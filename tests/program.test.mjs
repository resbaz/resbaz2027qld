import test from 'node:test';
import assert from 'node:assert/strict';
import { model, readData, validate } from '../scripts/content.mjs';
import { calendar } from '../scripts/calendar.mjs';
import { schemas } from '../scripts/schema.mjs';

function fixture() {
  const d = readData('demo');
  d.speakers = schemas.speakers.parse([{id:'alex',name:'Alex'},{id:'lee',name:'Lee'}]);
  d.sessions = schemas.sessions.parse([
    {id:'intro',title:'Intro',type:'Talk',speakers:['alex']},
    {id:'python',title:'Python',type:'Workshop',speakers:['lee']},
    {id:'clinic',title:'Clinic',type:'Drop-in'}
  ]);
  d.sponsors = [{name:'Test organisation'}];
  d.schedule = {
    rooms:{a:'Alpha',b:'Bravo'},
    slots:[
      {date:'2027-06-22',start:'10:00',end:'11:00',session:'intro',room:'a'},
      {date:'2027-06-22',start:'10:15',end:'11:30',session:'python',room:'b'},
      {date:'2027-06-23',start:'09:00',end:'10:30',session:'python',room:'a'}
    ]
  };
  return d;
}
test('closed switches hide all directory content',()=>{
  const event=model(fixture());
  for (const key of ['speakers','sessions','slots','tiers']) assert.equal(event[key].length,0);
});
test('local preview joins repeated, parallel and unscheduled sessions',()=>{
  const d=fixture();
  d.schedule.slots.reverse();
  const e=model(d,'preview');
  assert.equal(e.days[0].slots[0].talk.title,'Intro');
  assert.equal(e.sessions[1].bookings.length,2);
  assert.equal(e.sessions[2].bookings.length,0);
  assert.equal(e.speakers[1].talks[0].id,'python');
  assert.equal(e.slots[1].talk.people[0].name,'Lee');
});
test('session list may be released before timetable and speakers',()=>{
  const d=fixture();
  d.config.publish.sessions=true;
  const e=model(d);
  assert.equal(e.sessions.length,3);
  assert.equal(e.sessions[0].people.length,0);
  assert.equal(e.sessions[0].bookings.length,0);
});
test('same room and speaker may have adjacent bookings',()=>{
  const d=fixture();
  d.schedule.slots.push({...d.schedule.slots[0],start:'11:00',end:'12:15'});
  assert.doesNotThrow(()=>validate(d));
});
const invalid = [
  ['unknown speaker',d=>d.sessions[0].speakers.push('absent'),/unknown speaker/],
  ['duplicate speaker ID',d=>d.speakers.push(d.speakers[0]),/duplicate id/],
  ['duplicate session ID',d=>d.sessions.push(d.sessions[0]),/duplicate id/],
  ['unknown session',d=>d.schedule.slots[0].session='missing',/unknown session/],
  ['unknown room',d=>d.schedule.slots[0].room='missing',/unknown room/],
  ['date outside conference',d=>d.schedule.slots[0].date='2027-06-21',/outside/],
  ['time reversed',d=>d.schedule.slots[0].end='09:45',/end after/],
  ['room conflict',d=>d.schedule.slots[1].room='a',/overlaps.*room a/],
  ['speaker conflict',d=>d.sessions[1].speakers.push('alex'),/overlaps.*speaker alex/],
  ['missing photo',d=>d.speakers[0].photo='speakers/absent-photo-test.webp',/missing file/],
  ['schedule without session directory',d=>d.config.publish.schedule=true,/publish.sessions/],
  ['empty public directory',d=>{d.sponsors=[];d.config.publish.sponsors=true;},/no entries/]
];
for (const [name,change,expected] of invalid) test('rejects '+name,()=>{
  const d=fixture();change(d);assert.throws(()=>validate(d),expected);
});
test('schema rejects unknown fields, unsafe links and invalid times',()=>{
  const d=fixture();
  assert.equal(schemas.speakers.safeParse([{...d.speakers[0],typo:'test'}]).success,false);
  assert.equal(schemas.speakers.safeParse([{...d.speakers[0],url:'javascript:void(0)'}]).success,false);
  d.schedule.slots[0].start='25:00';
  assert.equal(schemas.schedule.safeParse(d.schedule).success,false);
});
test('all-day end is exclusive and calendar links match',()=>{
  const e=model(fixture());
  assert.match(calendar(e),/DTSTART;VALUE=DATE:20270622\r\nDTEND;VALUE=DATE:20270625/);
  assert.equal(new URL(e.google).searchParams.get('dates'),'20270622/20270625');
});
test('timed calendar converts Brisbane time, escapes and folds UTF-8',()=>{
  const d=fixture();
  d.sessions[0].title='A, B; '+'é'.repeat(110);
  const text=calendar(model(d,'preview'),true);
  assert.match(text,/DTSTART:20270622T000000Z/);
  assert.match(text,/DTSTART:20270622T230000Z/);
  assert.equal(text.match(/BEGIN:VEVENT/g).length,3);
  assert.match(text,/A\\, B\\;/);
  assert.ok(text.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
});
