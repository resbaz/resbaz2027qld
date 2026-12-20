import { calendar } from '../scripts/calendar.mjs';
export default class {
  data() { return {permalink: data => data.event.slots.length ? 'program.ics' : false}; }
  render({event}) {return calendar(event,true);}
}
