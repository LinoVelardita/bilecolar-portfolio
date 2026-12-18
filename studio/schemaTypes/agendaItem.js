import {defineArrayMember, defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {LinkIcon} from '@sanity/icons/Link'

const toPlainText = (blocks = []) =>
  blocks
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children || []).map((child) => child.text).join(''))
    .join(' ')

// "2026-11-13" -> "13/11/2026"
const formatDate = (date) => (date ? date.split('-').reverse().join('/') : '')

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
        'Gli eventi vengono raggruppati per anno e ordinati automaticamente dal più recente. Sul sito la data appare come GG/MM.',
      type: 'date',
      options: {dateFormat: 'DD/MM/YYYY'},
      validation: (rule) => rule.required().error('Inserisci la data dell’evento'),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Data mostrata (facoltativa)',
      description:
        'Lascia vuoto per mostrare automaticamente GG/MM. Compila solo per eventi su più giorni, es. “16-17/05” o “31/09-01/10”.',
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
    select: {text: 'text', date: 'date', dateLabel: 'dateLabel'},
    prepare({text, date, dateLabel}) {
      return {
        title: toPlainText(text) || 'Nuovo evento',
        subtitle: [formatDate(date), dateLabel && `mostrata come “${dateLabel}”`]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
