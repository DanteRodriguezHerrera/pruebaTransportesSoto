import {
  createContext,
  useContext,
  type Dispatch,
  type SetStateAction,
} from "react"

type TagsSelectionContextValue = {
  selectedTags: string[]
  setSelectedTags: Dispatch<SetStateAction<string[]>>
}

export const TagsSelectionContext =
  createContext<TagsSelectionContextValue | null>(null)

export const useTagsSelection = () => {
  const context = useContext(TagsSelectionContext)

  if (!context) {
    throw new Error(
      "useTagsSelection debe usarse dentro de TagsSelectionContext.Provider",
    )
  }

  return context
}
