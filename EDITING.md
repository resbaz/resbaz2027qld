# Edit the conference content

For a quick trial, run `npm.cmd run demo` and explore the fictional examples. Use `npm.cmd run preview` for your own entries. Save edits in the source files below. Eleventy regenerates the HTML, links and calendars.

## Which file do I change?

| Edit | Source |
| --- | --- |
| Conference name, tagline, dates, venue, transport links, contact address, registration, conduct and release switches | `_config.yml` |
| About text and program introductions | `_data/home.yml` |
| Profile, biography, affiliation, website and featured speakers | `_data/speakers.yml` |
| Workshop title, presenters, description, preparation and resources | `_data/sessions.yml` |
| Rooms, dates, times, parallel or repeated sessions | `_data/schedule.yml` |
| FAQs apart from registration | `_data/faq.yml` |
| Current sponsors, tiers, websites and logos | `_data/sponsors.yml` |
| Historical QUT material and links | `_data/archive.yml` |
| Portraits, sponsor marks and supporting files | `src/assets/speakers/`, `src/assets/sponsors/`, `src/assets/materials/` |
| Full working examples for testing | `examples/program/` |

**The relationship is simple.** A speaker has a short ID. A session lists its speaker IDs. A booking names a session ID and a room ID. Change a title once and the directory, timetable, profile links and calendar update together. Keep IDs stable when correcting names.

## Add a workshop from start to finish

The following entries are fictional and can be used together on a local practice branch. For an empty list, replace the entire `[]` line with the example. If entries already exist, append another item starting with a dash at the left margin. Keep the real program separate from the demo.

### A. Add the presenter

Open `_data/speakers.yml` and add this record.

```yaml
- id: alex-lee
  name: Dr Alex Lee
  affiliation: Example University
  role: Research data specialist
  featured: true
  bio: >-
    Alex helps research teams prepare datasets for analysis and teaches
    practical approaches to documenting their work.
```

Only `id` and `name` are required. Optional fields include `pronouns`, `url` and `photo`. To add a picture, save the file as `src/assets/speakers/alex-lee.webp` and add `photo: speakers/alex-lee.webp` at the same indentation as `name`. Without a photo, the site shows initials. The homepage shows featured presenters in file order or the first four if nobody is featured.

### B. Describe the workshop

Open `_data/sessions.yml` and add this record.

```yaml
- id: clean-data
  title: "Research data: from spreadsheet to analysis"
  type: Workshop
  speakers: [alex-lee]
  level: Beginner
  description: >-
    Bring a small spreadsheet and learn how to check missing data,
    choose consistent column names and document each change.
  preparation: Bring a charged laptop with spreadsheet software.
  resources:
    - label: R for Data Science
      url: https://r4ds.hadley.nz/
```

Use `speakers: [alex-lee, sam-taylor]` for two presenters once both records exist. The session directory lists sessions with no assigned time. A material can also point to `materials/clean-data.pdf` if the file exists in `src/assets/materials/`. Use clear public filenames. All other resource links must be HTTP or HTTPS URLs.

A break is a short record with no presenters. For example, append the following to the same list.

```yaml
- id: lunch
  title: Lunch
  type: Break
```

### C. Assign rooms and times

In `_data/schedule.yml` replace the empty `rooms: {}` and `slots: []` lines with the following example. Later, add entries under the existing headings. Each heading appears once.

```yaml
rooms:
  lab: Example computer lab
  foyer: Example foyer
slots:
  - date: "2027-06-22"
    start: "09:30"
    end: "11:00"
    room: lab
    session: clean-data
  - date: "2027-06-22"
    start: "12:00"
    end: "13:00"
    room: foyer
    session: lunch
  - date: "2027-06-23"
    start: "10:00"
    end: "11:30"
    room: lab
    session: clean-data
```

This example offers the same workshop twice. Its description is maintained in one place. To move it, edit only the relevant booking. To change a room’s public name, edit its label once under `rooms`.

- **Parallel sessions** can overlap if rooms and presenters differ. No empty placeholders are necessary.
- **Multi-part workshops** can reuse an ID when the description is identical. Give parts separate IDs if the content differs. Explain attendance requirements in the description.
- **Breaks and plenaries** occupy the room listed. For a whole-conference break, check that other rooms are free. The validator checks bookings against shared rooms and people.
- **Cancellation** can be handled by removing a booking and revising the session description or title. Remove the session itself only after removing all references to it.

### D. Inspect your changes

```powershell
npm.cmd run validate
npm.cmd run preview
```

Open the [schedule](http://localhost:8082/schedule/), [session list](http://localhost:8082/sessions/) and [speaker directory](http://localhost:8082/speakers/). Check that both times appear on the workshop page. Move the second booking and save. The running preview should update automatically.

To try validation, temporarily overlap two bookings in the same room. The terminal identifies the conflicting rows. Undo the edit, save and recheck. Stop with **Ctrl+C**.

## Release sections when approved

The `publish` block in `_config.yml` controls whole lists. All entries in a released section appear. Keep unapproved additions to an already live section on a separate working branch until approved. Avoid putting confidential information in Git or in publicly served assets.

The following example releases speakers, sessions and the schedule while leaving the 2026 sponsor acknowledgements in place.

```yaml
publish:
  speakers: true
  sessions: true
  schedule: true
  sponsors: false
```

| Switch | Behaviour when enabled |
| --- | --- |
| `speakers` | The 2027 directory and featured speakers replace the archived keynote section. |
| `sessions` | Session descriptions appear. They can be released before times or presenters. |
| `schedule` | The home page links to the timetable. Session pages display room and time details. A timed calendar becomes available. Requires `sessions: true`. |
| `sponsors` | The 2027 tier list replaces the 2026 sponsor acknowledgements. |

**Before pushing**, run `npm.cmd run dev` to check what the public will see. Stop it and run `npm.cmd run check`. If you tried the fictional examples in the real files, remove them before committing. The project checks for empty enabled sections and invalid references. It cannot determine whether the organisers approved an entry.

## Registration, sponsors and other updates

### Open registration

Set `registration.url` in `_config.yml` to the approved ticket link, then edit `status` and `answer` together. While the URL is empty the registration summary opens the FAQ. With a URL it opens the ticket page directly. The FAQ retains the details. To close registration, clear the URL and update the wording.

The `involve` link is the contributor form. Leave that separate from attendance. Setting `involve: ""` hides the contributor action and its linked FAQ. Remove the invitation from `programIntro` at the same time. When finalised, enter the 2027 code of conduct URL under `conduct` to replace the archive link.

### Add a sponsor

Save the approved image in `src/assets/sponsors/` and reference it in `_data/sponsors.yml`. The following example assumes that the file exists.

```yaml
- name: Example Research Network
  tier: Gold
  logo: sponsors/example.webp
  url: https://example.org/
```

Only `name` is required. Omit `logo` to display the organisation name. Groups appear in the order their tier first appears in the file. Use identical spelling for a shared tier.

### Add a question

Append a record to `_data/faq.yml`. Use `contact`, `involvement` or an HTTP(S) URL for the optional link. A question with no link needs only `question` and `answer`.

```yaml
- question: Who can help me choose a workshop?
  answer: Contact the conference team with your research interests.
  link: contact
  label: Email the organisers
```

### Update dates and calendars

Enter inclusive dates in `_config.yml` and update the slot dates to match. The date line, weekday range, page titles, all-day download and Google Calendar link are generated. The program download contains each booking, including breaks and parallel sessions. Calendar imports are snapshots. Participants must check for changes on the site.

Use Brisbane local time in YAML. The calendar code uses AEST, UTC+10, and accounts for sessions falling on the previous UTC date. If you reuse this project outside Queensland, review time zone logic in `scripts/calendar.mjs`.

## YAML checks that save time

- Use two spaces per level and no tabs. Quote dates, times, numeric-looking room labels and text containing a colon followed by a space or a hash preceded by a space.
- Start IDs with a lowercase letter. Use lowercase letters, digits and hyphens. Write `python-intro`, for example.
- Keep `true` and `false` unquoted. Use `[]` for an empty list and `{}` for an empty room mapping.
- A folded block starting with `>-` joins wrapped lines. A literal block starting with `|-` preserves line breaks in biographies and session descriptions.
- Text is escaped for display. Use structured resource and profile links instead of embedding HTML.
- Match filenames exactly, including capital letters. Use letters, numbers, underscores and hyphens in image filenames.
- Validation reports list positions starting at 1. A message such as `sessions.yml — #2.title` points to the second record's title. The terminal may report a line and column for malformed YAML.
