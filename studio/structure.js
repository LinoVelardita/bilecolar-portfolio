import {CalendarIcon} from '@sanity/icons/Calendar'
import {FolderIcon} from '@sanity/icons/Folder'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {UserIcon} from '@sanity/icons/User'
import {BIO_DOCUMENT_ID} from './schemaTypes/bio'
import {WORK_SECTIONS} from './schemaTypes/work'

const API_VERSION = '2025-02-19'
const BY_YEAR = [{field: 'year', direction: 'desc'}]

// Studio sidebar: Works (one list per website section), Agenda, Bio.
export const structure = (S) =>
  S.list()
    .title('Contenuti del sito')
    .items([
      S.listItem()
        .id('works')
        .title('Works')
        .icon(ProjectsIcon)
        .child(
          S.list()
            .title('Works')
            .items([
              // Creating a work from inside a section pre-selects that section.
              ...WORK_SECTIONS.map(({title, value}) =>
                S.listItem()
                  .id(`works-${value}`)
                  .title(title)
                  .icon(FolderIcon)
                  .child(
                    S.documentList()
                      .id(`works-${value}`)
                      .title(title)
                      .schemaType('work')
                      .apiVersion(API_VERSION)
                      .filter('_type == "work" && section == $section')
                      .params({section: value})
                      .defaultOrdering(BY_YEAR)
                      .initialValueTemplates([
                        S.initialValueTemplateItem('work-by-section', {section: value}),
                      ]),
                  ),
              ),
              S.divider(),
              S.documentTypeListItem('work')
                .id('works-all')
                .title('Tutti i works')
                .child(S.documentTypeList('work').title('Tutti i works').defaultOrdering(BY_YEAR)),
            ]),
        ),
      S.documentTypeListItem('agendaItem')
        .id('agenda')
        .title('Agenda')
        .icon(CalendarIcon)
        .child(
          S.documentTypeList('agendaItem')
            .title('Agenda')
            .defaultOrdering([{field: 'date', direction: 'desc'}]),
        ),
      S.divider(),
      S.listItem()
        .id('bio')
        .title('Bio')
        .icon(UserIcon)
        .child(S.document().schemaType('bio').documentId(BIO_DOCUMENT_ID).title('Bio')),
    ])
