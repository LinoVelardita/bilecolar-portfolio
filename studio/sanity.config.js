import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {itITLocale} from '@sanity/locale-it-it'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

// Project ID and dataset are public identifiers, not secrets.
// Never put API tokens in this folder: the Studio is shipped to the browser.
const SINGLETON_TYPES = new Set(['bio'])
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'bilecolar',
  projectId: '1f99tgsv',
  dataset: 'production',

  plugins: [structureTool({structure}), itITLocale()],

  schema: {
    types: schemaTypes,
    templates: (templates) => [
      // The Bio is a single document: it cannot be created from the "+" menu.
      ...templates.filter(({schemaType}) => !SINGLETON_TYPES.has(schemaType)),
      {
        id: 'work-by-section',
        title: 'Work',
        schemaType: 'work',
        parameters: [{name: 'section', type: 'string'}],
        value: ({section}) => ({section}),
      },
    ],
  },

  document: {
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global'
        ? prev.filter(({templateId}) => templateId !== 'work-by-section')
        : prev,
    // The Bio can be edited and published, but not deleted or duplicated.
    actions: (prev, {schemaType}) =>
      SINGLETON_TYPES.has(schemaType)
        ? prev.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
        : prev,
  },
})
