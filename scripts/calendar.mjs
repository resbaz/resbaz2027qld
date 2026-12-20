import { after } from './content.mjs';

const compact = text => text.replace(/[-:]/g,'');
const escape = text => text.replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replace(/\r?\n/g,'\\n');
// RFC 5545 specifies at most 75 octets per line, not 75 characters.
function fold(line) {
  let count = 0, result = '';
  for (const ch of line) {
    const bytes = Buffer.byteLength(ch);
    if (count+bytes>75) {result+='\r\n '; count=1;}
    result+=ch;
    count+=bytes;
  }
  return result;
}
// Brisbane observes UTC+10 throughout the year.
function utc(date, time) {
  return compact(new Date(date + 'T' + time + ':00+10:00').toISOString().slice(0,19)) + 'Z';
}
export function calendar(event, program = false) {
  const stamp = compact(new Date().toISOString().slice(0,19))+'Z';
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ResBaz Queensland//Conference//EN','CALSCALE:GREGORIAN'];
  function entry(id, start, end, title, location, description) {
    lines.push('BEGIN:VEVENT','UID:resbazqld-'+event.year+'-'+id+'@resbaz.github.io',
      'DTSTAMP:'+stamp,'DTSTART'+start,'DTEND'+end,'SUMMARY:'+escape(title),
      'LOCATION:'+escape(location),'DESCRIPTION:'+escape(description),'END:VEVENT');
  }
  if (program) {
    for (const s of event.slots) {
      const presenters = s.talk.people.map(p=>p.name).join(', ');
      entry([s.session,s.room,s.date,compact(s.start)].join('-'), ':'+utc(s.date,s.start), ':'+utc(s.date,s.end),
        s.talk.title, s.roomName + ', ' + event.where, [event.name,presenters,s.talk.description].filter(Boolean).join('\n'));
    }
  } else {
    entry('conference',';VALUE=DATE:'+compact(event.config.start),';VALUE=DATE:'+compact(after(event.config.end)),
      event.name,event.where,event.config.fullName);
  }
  return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
}
