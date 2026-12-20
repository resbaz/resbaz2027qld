import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { schemas } from './schema.mjs';

const programFiles = new Set(['speakers', 'sessions', 'schedule', 'sponsors']);
const fail = message => { throw new Error(message); };

export function readData(mode = 'public') {
  const data = {};
  for (const [key, schema] of Object.entries(schemas)) {
    let file = key === 'config' ? '_config.yml' : '_data/' + key + '.yml';
    if (mode === 'demo' && programFiles.has(key)) file = 'examples/program/' + key + '.yml';
    try {
      const doc = parse(readFileSync(file, 'utf8'), { maxAliasCount: 20 });
      const result = schema.safeParse(doc);
      if (!result.success) fail(result.error.issues.map(issue =>
        (issue.path.map(p => typeof p === 'number' ? '#' + (p + 1) : p).join('.') || 'document') +
        ' — ' + issue.message).join('\n'));
      data[key] = result.data;
    } catch (error) {
      fail(file + ' — ' + error.message);
    }
  }
  // Keep example dates stable even when the real conference changes.
  if (mode === 'demo') {
    Object.assign(data.config, {start:'2027-06-22', end:'2027-06-24'});
    for(const key of programFiles) data.config.publish[key] = false;
  }
  return data;
}

function unique(rows, key, file) {
  const seen = new Set();
  for (const row of rows) {
    const value = row[key].toLowerCase();
    if (seen.has(value)) fail(file + '.yml — duplicate ' + key + ' "' + row[key] + '"');
    seen.add(value);
  }
}

// Match case on Windows too. Linux and Pages treat different spellings as different files.
function asset(file, context) {
  if (!file) return;
  let path = 'src/assets';
  for (const part of file.split('/')) {
    if (!readdirSync(path).includes(part)) fail(context + ' — missing file or incorrect case: src/assets/' + file);
    path = join(path, part);
  }
  if (!statSync(path).isFile()) fail(context + ' — expected a file: ' + path);
}

export function validate(data) {
  const { config, sessions, speakers, schedule, sponsors, archive } = data;
  const { slots, rooms } = schedule;
  const { publish } = config;
  if (config.start > config.end) fail('_config.yml — end is earlier than start');
  if (publish.schedule && !publish.sessions) fail('_config.yml — publishing the schedule also requires publish.sessions: true');
  for (const [key, enabled] of Object.entries(publish)) {
    if (enabled && !(key === 'schedule' ? slots : data[key]).length)
      fail('_config.yml — publish.' + key + ' is true but ' + key + '.yml has no entries');
  }
  unique(speakers, 'id', 'speakers');
  unique(sessions, 'id', 'sessions');
  unique(sponsors, 'name', 'sponsors');
  unique(Object.values(rooms).map(name => ({name})), 'name', 'schedule');
  for (const person of [...speakers, ...archive.keynotes]) asset(person.photo, person.name);
  for (const org of [...sponsors, ...archive.sponsors]) asset(org.logo, org.name);
  const speakerIds = new Set(speakers.map(p => p.id));
  const sessionById = new Map(sessions.map(s => [s.id, s]));
  for (const session of sessions) {
    const where = 'sessions.yml — ' + session.id;
    if (new Set(session.speakers).size !== session.speakers.length) fail(where + ' repeats a speaker');
    for (const ref of session.speakers) {
      if (!speakerIds.has(ref)) fail(where + ' refers to unknown speaker "' + ref + '"');
    }
    for (const resource of session.resources) {
      if (resource.url.startsWith('materials/')) asset(resource.url, where);
    }
  }
  // Sort before comparing. Adjacent bookings may touch, but may never overlap.
  const ordered = slots.map((row,i) => ({...row, row: i + 1})).sort(compareSlots);
  const last = new Map();
  for (const slot of ordered) {
    const where = 'schedule.yml — slot #' + slot.row + ' (' + slot.session + ' on ' + slot.date + ' ' + slot.start + ')';
    if (!Object.hasOwn(rooms,slot.room)) fail(where + ' has unknown room "' + slot.room + '"');
    const session = sessionById.get(slot.session);
    if (!session) fail(where + ' has unknown session "' + slot.session + '"');
    if (slot.start >= slot.end) fail(where + ' must end after it starts');
    if (slot.date < config.start || slot.date > config.end) fail(where + ' is outside the conference dates');
    const resources = ['room ' + slot.room, ...session.speakers.map(id => 'speaker ' + id)];
    for (const owner of resources) {
      const prior = last.get(owner);
      if (prior && prior.date === slot.date && prior.end > slot.start)
        fail(where + ' overlaps slot #' + prior.row + ' (' + prior.session + ') for ' + owner);
      last.set(owner,slot);
    }
  }
  return data;
}

function compareSlots(a,b) {
  return (a.date+a.start+a.room).localeCompare(b.date+b.start+b.room);
}
export function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-AU', {timeZone:'UTC', ...options}).format(new Date(date));
}
const weekday = d => formatDate(d, {weekday:'long'});
const monthDay = d => formatDate(d, {day:'numeric',month:'long'});
const dayLabel = d => weekday(d) + ' ' + monthDay(d);

export function model(data, mode = 'public') {
  const { config, home, faq, archive } = validate(data);
  const { start, end, venue } = config;
  const year = start.slice(0,4);
  const name = config.name + ' ' + year;
  const dates = new Intl.DateTimeFormat('en-AU', {timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})
    .formatRange(new Date(start), new Date(end)).replace(/\s*–\s*/g, '–');
  const weekdays = weekday(start) + (start === end ? '' : ' to ' + weekday(end));
  const where = venue.name + ' (' + venue.building + '), ' + venue.institution + ', ' + venue.campus + ', ' + venue.city;
  const show = key => (mode !== 'public' || config.publish[key]) && Boolean((key==='schedule' ? data.schedule.slots : data[key]).length);
  const speakers = show('speakers') ? data.speakers.map(p => ({
    ...p, initials: p.name.replace(/^(Dr|Prof|Professor|Mr|Ms)\.?\s+/i,'').split(/\s+/).slice(0,2).map(s=>s[0]).join('')
  })) : [];
  const sessions = show('sessions') ? data.sessions.map(s => ({
    ...s, people: s.speakers.map(id => speakers.find(p=>p.id===id)).filter(Boolean)
  })) : [];
  const slots = show('schedule') ? data.schedule.slots.slice().sort(compareSlots).map(s => ({
    ...s, roomName: data.schedule.rooms[s.room], label: dayLabel(s.date),
    talk: sessions.find(t => t.id === s.session)
  })) : [];
  const days = [...new Set(slots.map(s=>s.date))].map(date=>({
    date, label:dayLabel(date), slots:slots.filter(s=>s.date===date)
  }));
  const rooms = [...new Set(slots.map(s=>s.roomName))].sort();
  const directory = speakers.map(p=>({...p,talks:sessions.filter(s=>s.speakers.includes(p.id))}));
  const featured = directory.filter(p=>p.featured);
  const sponsors = show('sponsors') ? data.sponsors : [];
  const tiers = [...new Set(sponsors.map(s=>s.tier || ''))].map(tier => ({
    tier, members:sponsors.filter(s=>(s.tier||'')===tier)
  }));
  const questions = faq.filter(f=>f.link!=='involvement'||config.involve).map(f=>({
    ...f, url:f.link==='contact' ? 'mailto:'+config.email : f.link==='involvement' ? config.involve : f.link,
    label:f.label || (f.link==='contact' ? config.email : f.link==='involvement' ? 'Get involved' : f.link)
  }));
  return {
    config, venue, home, archive, questions, mode, name, year, dates, weekdays, where,
    speakers:directory, featured:featured.length ? featured : directory.slice(0,4),
    sessions:sessions.map(t=>({...t, bookings:slots.filter(s=>s.session===t.id)})),
    days, rooms, slots, tiers, types:[...new Set(sessions.map(t=>t.type))].sort(),
    ics: 'ResBaz-QLD-' + year + '.ics',
    google:'https://calendar.google.com/calendar/render?' + new URLSearchParams({
      action:'TEMPLATE',text:name,location:where,details:config.fullName,
      dates:start.replaceAll('-','')+'/'+after(end).replaceAll('-','')
    })
  };
}
export const after = date => new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
export const load = (mode='public') => model(readData(mode), mode);
