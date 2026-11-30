import { useMemo, useRef, useState, type KeyboardEvent } from "react"

import { Times } from "@primeicons/react"
import {
  AutoComplete,
  type AutoCompleteInputValueChangeEvent,
  type AutoCompleteRootInstance,
  type AutoCompleteValueChangeEvent,
} from "@primereact/ui/autocomplete"
import { Chip, type ChipRootRemoveEvent } from "@primereact/ui/chip"

import { useTagsSelection } from "./TagsSelectionContext"

type TagsAutocompleteProps = {
  tagsList: string[]
}

export const TagsAutocomplete = ({ tagsList }: TagsAutocompleteProps) => {
  const { selectedTags, setSelectedTags } = useTagsSelection()
  const autoCompleteRef = useRef<AutoCompleteRootInstance>(null)
  const justSelectedRef = useRef(false)
  const [inputValue, setInputValue] = useState("")

  // Deriva las opciones a partir de la lista original: filtrar no debe
  // reemplazar `tagsList`, o las búsquedas siguientes perderían opciones.
  const filteredTags = useMemo(() => {
    const query = inputValue.trim().toLowerCase()

    return tagsList.filter(
      tag =>
        !selectedTags.includes(tag) &&
        (query === "" || tag.toLowerCase().includes(query)),
    )
  }, [tagsList, selectedTags, inputValue])

  const onValueChange = (event: AutoCompleteValueChangeEvent) => {
    const value = event.value as string
    if (value) {
      setSelectedTags(prev => (prev.includes(value) ? prev : [...prev, value]))
      justSelectedRef.current = true
    }
  }

  const onInputValueChange = (event: AutoCompleteInputValueChangeEvent) => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false
      setInputValue("")
      return
    }

    setInputValue(event.query)
  }

  const removeTag = (event: ChipRootRemoveEvent, tag: string) => {
    event.originalEvent.stopPropagation()
    const currentIndex = selectedTags.indexOf(tag)
    setSelectedTags(prev => prev.filter(item => item !== tag))

    requestAnimationFrame(() => {
      if (currentIndex > 0) {
        const rootElement = autoCompleteRef.current?.elementRef.current
        const removeButtons = rootElement?.querySelectorAll<HTMLElement>(
          '[data-scope="chip"][data-part="remove"]',
        )
        removeButtons?.[currentIndex - 1]?.focus()
      } else {
        autoCompleteRef.current?.focus()
      }
    })
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.code === "Backspace" && !inputValue && selectedTags.length > 0) {
      setSelectedTags(prev => prev.slice(0, -1))
    }
  }

  return (
    <AutoComplete.Root
      ref={autoCompleteRef}
      options={filteredTags}
      value={null}
      inputValue={inputValue}
      onValueChange={onValueChange}
      onInputValueChange={onInputValueChange}
      className="w-full rounded-lg border border-slate-200 bg-white p-1.5 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
    >
      <AutoComplete.Trigger as="div" className="flex min-h-9 flex-wrap items-center gap-1">
        <AutoComplete.Value placeholder="Buscar tag..." className="text-sm text-slate-500">
          <div className="flex flex-wrap items-center gap-1">
            {selectedTags.map(tag => (
              <Chip.Root
                key={tag}
                className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-700 ring-1 ring-blue-100"
                onRemove={(event: ChipRootRemoveEvent) => removeTag(event, tag)}
              >
                <Chip.Label className="text-xs font-medium">{tag}</Chip.Label>
                <Chip.Remove className="text-blue-500 transition hover:text-blue-700">
                  <Times className="text-[0.5rem]!" />
                </Chip.Remove>
              </Chip.Root>
            ))}
            <AutoComplete.Input
              aria-label="Buscar tag"
              placeholder="Buscar tag..."
              className="min-w-24 flex-1 bg-transparent px-1.5 py-0.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              onKeyDown={onInputKeyDown}
            />
          </div>
        </AutoComplete.Value>
      </AutoComplete.Trigger>
      <AutoComplete.Portal>
        <AutoComplete.Positioner>
          <AutoComplete.Popup className="rounded-xl border border-slate-200 p-1 shadow-lg">
            <AutoComplete.List style={{ maxHeight: "14rem" }} />
            <AutoComplete.Empty className="px-3 py-2 text-sm text-slate-500">
              No se encontraron tags
            </AutoComplete.Empty>
          </AutoComplete.Popup>
        </AutoComplete.Positioner>
      </AutoComplete.Portal>
    </AutoComplete.Root>
  )
}

export default TagsAutocomplete
