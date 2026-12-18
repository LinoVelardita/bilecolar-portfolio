import {useCallback, useEffect, useState} from 'react'
import {set, unset} from 'sanity'
import {formatAgendaDate, parseAgendaDate} from '../schemaTypes/agendaDate'

// Input for the agenda "Data" field: the editor types "GG/MM/AAAA" or "UPCOMING"
// (any case) and the document stores "AAAA-MM-GG" or "upcoming" (see agendaDate.js).
// It reuses Sanity's default text input, only changing the text it shows.
export function AgendaDateInput(props) {
  const {value, onChange, elementProps, renderDefault, displayInlineChanges} = props
  const [text, setText] = useState(() => formatAgendaDate(value))

  // Follow changes made outside this input (another editor, undo, discarded draft)
  useEffect(() => {
    setText((current) =>
      parseAgendaDate(current) === (value || '') ? current : formatAgendaDate(value),
    )
  }, [value])

  const handleChange = useCallback(
    (event) => {
      const nextText = event.currentTarget.value
      setText(nextText)
      const next = parseAgendaDate(nextText)
      onChange(next ? set(next) : unset())
    },
    [onChange],
  )

  const onBlur = elementProps.onBlur
  const handleBlur = useCallback(
    (event) => {
      // Tidy up what was typed: "1/2/2027" -> "01/02/2027", "upcoming" -> "UPCOMING"
      setText((current) => formatAgendaDate(parseAgendaDate(current)))
      if (onBlur) onBlur(event)
    },
    [onBlur],
  )

  // Inline change view (read-only comparison): keep Sanity's default
  if (displayInlineChanges) return renderDefault(props)

  return renderDefault({
    ...props,
    elementProps: {
      ...elementProps,
      value: text,
      onChange: handleChange,
      onBlur: handleBlur,
      placeholder: 'GG/MM/AAAA oppure UPCOMING',
    },
  })
}
