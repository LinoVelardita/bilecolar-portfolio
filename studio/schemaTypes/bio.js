import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'

// Singleton: there is only one Bio document (id below), opened directly from the Studio menu.
export const BIO_DOCUMENT_ID = 'sanity-bio'

export const bio = defineType({
  name: 'bio',
  title: 'Bio',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'text',
      title: 'Testo della biografia',
      description: 'Il testo mostrato nella pagina About.',
      type: 'text',
      rows: 16,
      validation: (rule) => rule.required().error('La biografia non può essere vuota'),
    }),
    defineField({
      name: 'image',
      title: 'Foto',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Testo alternativo',
          description: 'Breve descrizione della foto, per accessibilità e motori di ricerca.',
          type: 'string',
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Bio'}),
  },
})
