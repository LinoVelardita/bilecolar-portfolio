import {defineArrayMember, defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {LinkIcon} from '@sanity/icons/Link'
import {AgendaDateInput} from '../components/AgendaDateInput'
import {formatAgendaDate, isUpcoming, validateAgendaDate, validateUpcomingYear} from './agendaDate'

const toPlainText = (blocks = []) =>
  blocks
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children || []).map((child) => child.text).join(''))
    .join(' ')

export const agendaItem = defineType({
  name: 'agendaItem',
  title: 'Evento in agenda',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({
      name: 'date',
      title: 'Data',
      description:
        'Scrivi la data come GG/MM/AAAA (es. 13/11/2026), oppure UPCOMING se non è ancora fissata. Gli eventi con data vengono raggruppati per anno e ordinati automaticamente dal più recente (sul sito la data appare come GG/MM). Per gli eventi UPCOMING scegli l’anno nel campo “Anno” qui sotto.',
      // Stored as "AAAA-MM-GG" or "upcoming" (see agendaDate.js), so it still sorts by date
      type: 'string',
      components: {input: AgendaDateInput},
      validation: (rule) => [
        rule.required().error('Inserisci la data dell’evento oppure UPCOMING'),
        rule.custom(validateAgendaDate),
      ],
    }),
    defineField({
      name: 'upcomingYear',
      title: 'Anno',
      description:
        'Sotto quale anno mostrare l’evento UPCOMING: compare in cima a quell’anno. Se l’anno non ha ancora altri eventi, viene aggiunto all’agenda.',
      type: 'number',
      // Only for UPCOMING events: dated events take the year from their date
      hidden: ({parent}) => !isUpcoming(parent?.date),
      validation: (rule) => rule.custom((year, context) => validateUpcomingYear(year, context.parent?.date)),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Data mostrata (facoltativa)',
      description:
        'Lascia vuoto per mostrare automaticamente GG/MM (o UPCOMING). Compila solo per eventi su più giorni, es. “16-17/05” o “31/09-01/10”.',
      type: 'string',
    }),
    defineField({
      name: 'text',
      title: 'Testo',
      description:
        'Appare dopo la data e il “•”. Es. “Noise//e, Milano (IT), I’m learning…, screening”. Per aggiungere un link seleziona una parola e clicca l’icona della catena.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normale', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [],
            annotations: [
              defineArrayMember({
                name: 'link',
                title: 'Link',
                type: 'object',
                icon: LinkIcon,
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule
                        .required()
                        .uri({scheme: ['http', 'https', 'mailto']})
                        .error('Inserisci un link valido, es. https://…'),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
      validation: (rule) => rule.required().min(1).error('Scrivi il testo dell’evento'),
    }),
  ],
  orderings: [
    {
      title: 'Data (più recenti prima)',
      name: 'dateDesc',
      by: [{field: 'date', direction: 'desc'}],
    },
  ],
  preview: {
    select: {text: 'text', date: 'date', dateLabel: 'dateLabel', upcomingYear: 'upcomingYear'},
    prepare({text, date, dateLabel, upcomingYear}) {
      const when = isUpcoming(date) ? `UPCOMING ${upcomingYear || '(anno da scegliere)'}` : formatAgendaDate(date)
      return {
        title: toPlainText(text) || 'Nuovo evento',
        subtitle: [when, dateLabel && `mostrata come “${dateLabel}”`]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
