import {defineArrayMember, defineField, defineType} from 'sanity'
import {ProjectsIcon} from '@sanity/icons/Projects'

// Sections of the "Works" page. `value` is what the website uses for the tabs
// (#works/acousmatic, #works/av, #works/installations, #works/release):
// do not change the values. The order here is the order shown in the Studio.
export const WORK_SECTIONS = [
  {title: 'Acousmatic', value: 'acousmatic'},
  {title: 'A/V', value: 'av'},
  {title: 'Installations', value: 'installations'},
  {title: 'Release', value: 'release'},
]

// URL-safe slug, compatible with the slugs the website already uses
// ("Sinestesia #1" -> "sinestesia-1", "I’m learning…" -> "im-learning").
export function slugifyTitle(input) {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
}

export const work = defineType({
  name: 'work',
  title: 'Work',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    {name: 'content', title: 'Contenuto', default: true},
    {name: 'credits', title: 'Credits'},
    {name: 'presented', title: 'Presented at'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Titolo',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required().error('Il titolo è obbligatorio'),
    }),
    defineField({
      name: 'section',
      title: 'Sezione',
      description: 'In quale sezione della pagina Works deve comparire.',
      type: 'string',
      group: 'content',
      options: {list: WORK_SECTIONS, layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.required().error('Scegli una sezione'),
    }),
    defineField({
      name: 'year',
      title: 'Anno',
      description: 'Mostrato sulla copertina. I lavori sono ordinati dal più recente.',
      type: 'number',
      group: 'content',
      validation: (rule) =>
        rule.required().integer().min(1900).max(2100).error('Inserisci un anno valido, es. 2026'),
    }),
    defineField({
      name: 'cover',
      title: 'Copertina',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      validation: (rule) => rule.required().error('Carica una copertina'),
    }),
    defineField({
      name: 'description',
      title: 'Descrizione',
      type: 'text',
      rows: 8,
      group: 'content',
    }),
    defineField({
      name: 'link',
      title: 'Link al lavoro',
      description: 'SoundCloud, Bandcamp, Vimeo, YouTube… Diventa il pulsante “Listen / View project →”.',
      type: 'url',
      group: 'content',
      validation: (rule) =>
        rule.uri({scheme: ['http', 'https']}).error('Il link deve iniziare con https://'),
    }),
    defineField({
      name: 'slug',
      title: 'Indirizzo della pagina',
      description:
        'Facoltativo: clicca “Generate” per crearlo dal titolo. È la parte finale dell’indirizzo (bilecolar.com/#works/…). Se vuoto viene ricavato dal titolo.',
      type: 'slug',
      group: 'content',
      options: {source: 'title', slugify: slugifyTitle},
      validation: (rule) =>
        rule.custom((slug) => {
          if (!slug?.current) return true
          return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current)
            ? true
            : 'Usa solo lettere minuscole, numeri e trattini (oppure clicca “Generate”)'
        }),
    }),
    defineField({
      name: 'credits',
      title: 'Credits',
      description: 'Le righe vuote non vengono mostrate sul sito.',
      type: 'object',
      group: 'credits',
      options: {collapsible: false},
      fields: [
        defineField({name: 'title', title: 'Title', type: 'string'}),
        defineField({name: 'author', title: 'Author', type: 'string'}),
        defineField({name: 'year', title: 'Year', type: 'string'}),
        defineField({
          name: 'duration',
          title: 'Duration',
          description: 'Es. 9’57’’',
          type: 'string',
        }),
        defineField({
          name: 'extra',
          title: 'Altri credits',
          description: 'Righe aggiuntive mostrate dopo Duration (es. “Audio specs” → “stereo”).',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'creditRow',
              title: 'Credit',
              type: 'object',
              fields: [
                defineField({
                  name: 'label',
                  title: 'Voce',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'value',
                  title: 'Valore',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: {select: {title: 'label', subtitle: 'value'}},
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'presentedAt',
      title: 'Presented at',
      description:
        'Una riga per ogni presentazione, nell’ordine in cui devono comparire. Es. “27/09/26 — PAYSAGES | COMPOSÉS 2026, APNÉES, Grenoble (France)”. Se vuoto la sezione non viene mostrata.',
      type: 'array',
      group: 'presented',
      of: [defineArrayMember({type: 'string'})],
    }),
  ],
  orderings: [
    {
      title: 'Anno (più recenti prima)',
      name: 'yearDesc',
      by: [{field: 'year', direction: 'desc'}],
    },
  ],
  preview: {
    select: {title: 'title', year: 'year', section: 'section', media: 'cover'},
    prepare({title, year, section, media}) {
      const sectionTitle = WORK_SECTIONS.find((s) => s.value === section)?.title
      return {
        title,
        subtitle: [sectionTitle, year].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
