import { readData, validate } from './content.mjs';
try {
  const d = validate(readData());
  console.log('Valid YAML and references:', d.speakers.length, 'speakers,', d.sessions.length, 'sessions,', d.schedule.slots.length, 'bookings.');
  const booked = new Set(d.schedule.slots.map(s=>s.session));
  const pending = d.sessions.filter(s=>!booked.has(s.id)).map(s=>s.id);
  if (pending.length) console.log('Unscheduled (allowed):', pending.join(', '));
  console.log('Enabled sections:',Object.keys(d.config.publish).filter(k=>d.config.publish[k]).join(', ') || 'announcement only');
} catch (err) { console.error(err.message); process.exitCode=1; }
