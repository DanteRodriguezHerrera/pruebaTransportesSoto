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
      className="w-full p-inputtext focus-within:border-primary"
    >
      <AutoComplete.Trigger as="div" className="flex-wrap gap-1">
        <AutoComplete.Value placeholder="Buscar tag...">
          <div className="flex flex-wrap gap-1">
            {selectedTags.map(tag => (
              <Chip.Root
                key={tag}
                className="py-0.5"
                onRemove={(event: ChipRootRemoveEvent) => removeTag(event, tag)}
              >
                <Chip.Label className="text-xs">{tag}</Chip.Label>
                <Chip.Remove>
                  <Times className="text-[0.5rem]!" />
                </Chip.Remove>
              </Chip.Root>
            ))}
            <AutoComplete.Input
              placeholder="Buscar tag..."
              className="text-sm px-2 py-0.5 outline-none"
              onKeyDown={onInputKeyDown}
            />
          </div>
        </AutoComplete.Value>
      </AutoComplete.Trigger>
      <AutoComplete.Portal>
        <AutoComplete.Positioner>
          <AutoComplete.Popup>
            <AutoComplete.List style={{ maxHeight: "14rem" }} />
            <AutoComplete.Empty className="text-sm">
              No se encontraron tags
            </AutoComplete.Empty>
          </AutoComplete.Popup>
        </AutoComplete.Positioner>
      </AutoComplete.Portal>
    </AutoComplete.Root>
  )
}

export default TagsAutocomplete
