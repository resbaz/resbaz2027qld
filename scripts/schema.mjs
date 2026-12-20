import { z } from 'zod';

const text = z.string().trim().min(1);
const id = text.regex(/^[a-z][a-z0-9-]*$/, 'Use a lowercase ID such as data-skills');
const url = z.url({protocol: /^https?$/});
const mail = z.email();
const optionalLink = z.union([url, z.literal('')]).default('');
const image = text.regex(/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:webp|png|jpg|jpeg|svg|avif)$/i,
  'Use an image path relative to src/assets, e.g. speakers/lee.webp');
const material = text.regex(/^materials\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[A-Za-z0-9]+$/,
  'Use a path such as materials/slides.pdf');
const time = text.regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a quoted 24-hour time, e.g. "09:00"');
const date = z.iso.date();
const flag = z.boolean().default(false);
const list = item => z.array(item);
const object = z.strictObject;

const speaker = object({
  id, name: text, affiliation: text.optional(), role: text.optional(), pronouns: text.optional(),
  photo: image.optional(), bio: text.optional(), url: url.optional(), featured: flag
});
const session = object({
  id, title: text, type: text, speakers: list(id).default([]), description: text.optional(),
  preparation: text.optional(), level: text.optional(),
  resources: list(object({ label: text, url: z.union([url, material]) })).default([])
});
const sponsor = object({name: text, logo: image.optional(), url: url.optional(), tier: text.optional()});

export const schemas = {
  config: object({
    name: text, fullName: text, tagline: text, start: date, end: date, email: mail,
    linkedin: url, involve: optionalLink, conduct: optionalLink,
    venue: object({
      name: text, building: text, institution: text, campus: text, city: text, state: text,
      grid: text, landmark: text, map: url, mobility: url, publicTransport: url, parking: url, directions: url
    }),
    registration: object({status: text, url: optionalLink, answer: text}),
    publish: object({ speakers: z.boolean(), sessions: z.boolean(), schedule: z.boolean(), sponsors: z.boolean() })
  }),
  home: object({
    aboutTitle: text, about: list(text).min(1), programTitle: text, programIntro: text, programLive: text,
    speakerIntro: text, sponsorIntro: text
  }),
  faq: list(object({
    question: text, answer: text, link: z.union([z.enum(['contact', 'involvement']), url]).optional(),
    label: text.optional()
  })),
  archive: object({
    year: z.number().int(), url, conduct: url, schedule: url, speakers: url,
    workshops: list(object({title: text, text})),
    keynotes: list(object({name: text, topic: text, photo: image})),
    sponsors: list(sponsor)
  }),
  speakers: list(speaker),
  sessions: list(session),
  sponsors: list(sponsor),
  schedule: object({
    rooms: z.record(id, text), slots: list(object({ date, start: time, end: time, room: id, session: id }))
  })
};
