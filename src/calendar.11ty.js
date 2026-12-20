import { calendar } from '../scripts/calendar.mjs';
export default class {
  data() { return {permalink: data => data.event.ics}; }
  render({event}) {return calendar(event);}
}
