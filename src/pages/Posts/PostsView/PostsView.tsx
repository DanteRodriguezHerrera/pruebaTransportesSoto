// React Imports
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

// API Request
import { getAllPost } from "../../../Services/PostsServices/GetAllPosts"
import { getAllPostsBySearch } from "../../../Services/PostsServices/GetPostsBySearch"
import { getAllTags } from "../../../Services/PostsServices/GetAllPostsTags"
import { getAllUsers } from "../../../Services/AuthServices/GetAllUsers"
import { deletePostApi } from "../../../Services/PostsServices/DeletePost"
import { editPost } from "../../../Services/PostsServices/EditPost"

// Interfaces
import type { Post } from "../../../interfaces/posts.interface"
import type { IUser, Users } from "../../../interfaces/user.interface"

// Autocomplete
import { TagsAutocomplete } from "./TagsAutocomplete"
import { TagsSelectionContext } from "./TagsSelectionContext"

// PrimeReact, PrimeIcons
import { AngleUp } from "@primeicons/react/angle-up"
import { ThumbsDown } from "@primeicons/react/thumbs-down"
import { ThumbsUp } from "@primeicons/react/thumbs-up"
import {
  DataTable,
  type DataTablePaginationInstance,
} from "@primereact/ui/datatable"
import { Menu } from "@primereact/ui/menu"
import {
  AngleDoubleLeft,
  AngleLeft,
  EllipsisH,
  AngleRight,
  AngleDoubleRight,
  ChevronDown,
  Search,
  Times,
  Check,
  Pencil,
  Trash,
} from "@primeicons/react"
import {
  Paginator,
  type PaginatorRootChangeEvent,
  type PaginatorPagesInstance,
} from "@primereact/ui/paginator"
import type {
  UseDataTableEditingEvent,
  UseDataTablePageEvent,
  UseDataTableRowEditEvent,
} from "@primereact/types/headless/datatable"
import { Button } from "@primereact/ui/button"
import { InputText } from "@primereact/ui/inputtext"
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select"
import { IconField } from "@primereact/ui/iconfield"
import { Dialog } from '@primereact/ui/dialog';
import PostForm from "../PostForm/PostForm"

const TAG_COLORS = [
  "bg-sky-100 text-sky-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
  "bg-fuchsia-100 text-fuchsia-800",
  "bg-rose-100 text-rose-800",
  "bg-violet-100 text-violet-800",
  "bg-teal-100 text-teal-800",
  "bg-orange-100 text-orange-800",
]

const getTagColor = (tag: string) => {
  const hash = Array.from(tag).reduce(
    (total, char) => total + char.charCodeAt(0),
    0,
  )
  return TAG_COLORS[hash % TAG_COLORS.length]
}

type RowTagsEditorProps = {
  post: Post
  tagsList: string[]
  onTagsChange: (postId: number, tags: string[]) => void
}

const RowTagsEditor = ({ post, tagsList, onTagsChange }: RowTagsEditorProps) => {
  const [selectedTags, setSelectedTags] = useState<string[]>(post.tags)

  useEffect(() => {
    onTagsChange(post.id, selectedTags)
  }, [onTagsChange, post.id, selectedTags])

  return (
    <TagsSelectionContext.Provider value={{ selectedTags, setSelectedTags }}>
      <TagsAutocomplete tagsList={tagsList} />
    </TagsSelectionContext.Provider>
  )
}

type UserOption = IUser & { fullName: string }

const ROWS_OPTIONS = [10, 20, 30]

export const PostsView = () => {
  const [postsList, setPostsList] = useState<Post[]>()
  const [tagsList, setTagsList] = useState<string[]>([])
  const [userList, setUsersList] = useState<Users>()

  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [editingKeys, setEditingKeys] = useState<Record<string, boolean>>({})

  const [userInput, setUserInput] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const [selectedUser, setSelectedUser] = useState<IUser | null>(null)
  const [filterValue, setFilterValue] = useState("")

  const draftRef = useRef<Record<number, Partial<Post>>>({});

  const setDraftTags = useCallback((postId: number, tags: string[]) => {
    draftRef.current[postId] = { ...draftRef.current[postId], tags }
  }, [])

  const filteredUsers = useMemo<UserOption[]>(() => {
    const query = filterValue.trim().toLowerCase()

    return (
      userList?.users
        .map(user => ({
          ...user,
          fullName: `${user.firstName} ${user.lastName}`,
        }))
        .filter(user => user.fullName.toLowerCase().includes(query)) ?? []
    )
  }, [filterValue, userList])

  const updateSelectedTags: Dispatch<SetStateAction<string[]>> = value => {
    setSelectedTags(previous =>
      typeof value === "function" ? value(previous) : value,
    )
    setPage(0)
  }

  const visiblePosts = useMemo(
    () =>
      postsList?.filter(
        post =>
          selectedTags.every(tag => post.tags.includes(tag)) &&
          (!selectedUser || post.userId === selectedUser.id),
      ) ?? [],
    [postsList, selectedTags, selectedUser],
  )

  const getUserFullName = (userId: number) => {
    const user = userList?.users.find(candidate => candidate.id === userId)
    return user ? `${user.firstName} ${user.lastName}` : "—"
  }

  /*
    API Calls
  */
  const allPosts = async () => {
    const response = await getAllPost()
    setPostsList(response.posts)
    setUserInput("")
    setSelectedTags([])
    setSelectedUser(null)
    setFilterValue("")
    setPage(0)
  }

  const searchPosts = async () => {
    const query = userInput.trim()
    if (!query) {
      await allPosts()
      return
    }

    const response = await getAllPostsBySearch(query)
    setPostsList(response.posts)
    setPage(0)
  }

  const handlePostCreated = (post: Post) => {
    const updatedPosts = [...(postsList ?? []), post]
    setPostsList(updatedPosts)
    setPage(Math.max(0, Math.ceil(updatedPosts.length / rowsPerPage) - 1))
  }

  const deletePost = async (postId: number) => {
    try {
      await deletePostApi(postId)

      const updatedPosts = postsList?.filter(post => post.id !== postId)
      setPostsList(updatedPosts)
      setPage(current =>
        Math.min(current, Math.max(0, Math.ceil((updatedPosts?.length ?? 0) / rowsPerPage) - 1)),
      )
    } catch (error) {
      console.log(error)
    }
  }

  const handleEditingKeysChange = (event: UseDataTableEditingEvent) => {
    setEditingKeys(event.value)
  }

  const handleRowEditCancel = (event: UseDataTableRowEditEvent) => {
    const post = event.data as unknown as Post
    delete draftRef.current[post.id]
  }

  const handleRowEditSave = async (event: UseDataTableRowEditEvent) => {
    const post = event.data as unknown as Post
    const changes = draftRef.current[post.id]

    try {
      const response = await editPost(post.id, { tags: changes?.tags ?? post.tags })

      setPostsList(previous =>
        previous?.map(candidate => candidate.id === response.id ? response : candidate),
      )
      delete draftRef.current[post.id]
    } catch (error) {
      console.log(error)
      setEditingKeys(previous => ({ ...previous, [post.id]: true }))
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    allPosts()
    getAllTags().then(setTagsList);
    getAllUsers().then(setUsersList);
  }, [])

  return (
    <TagsSelectionContext.Provider
      value={{ selectedTags, setSelectedTags: updateSelectedTags }}
    >
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
              Panel
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Publicaciones
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Busca, filtra y edita tus posts desde un solo lugar.
            </p>
          </div>
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-100">
            {visiblePosts.length} {visiblePosts.length === 1 ? "post visible" : "posts visibles"}
          </span>
        </header>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">Filtros</span>
            <span className="text-slate-300">·</span>
            <span className="text-xs text-slate-500">Ajusta la tabla sin perder tu búsqueda</span>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] lg:items-end">
            <div className="flex min-w-0 flex-col gap-2">
              <label htmlFor="userInput" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Búsqueda por texto
              </label>
              <div className="flex gap-2">
                <IconField.Root className="min-w-0 flex-1">
                  <InputText
                    id="userInput"
                    value={userInput}
                    onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setUserInput(e.currentTarget.value)
                    }
                    placeholder="Buscar por título o contenido"
                    className="w-full"
                  />
                  <IconField.Inset>
                    <Search />
                  </IconField.Inset>
                </IconField.Root>
                <Button
                  type="button"
                  onClick={searchPosts}
                  className="shrink-0 gap-2"
                >
                  <Search />
                  Buscar
                </Button>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Filtrar por tags
              </span>
              <TagsAutocomplete tagsList={tagsList} />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Filtrar por usuario
              </span>
              <Select.Root
                options={filteredUsers}
                optionLabel="fullName"
                value={selectedUser}
                onValueChange={(e: SelectValueChangeEvent) => {
                  setSelectedUser(e.value as IUser | null)
                  setPage(0)
                }}
                className="w-full"
              >
                <Select.Trigger>
                  <Select.Value placeholder="Selecciona un usuario">
                    {selectedUser ? getUserFullName(selectedUser.id) : null}
                  </Select.Value>
                  <Select.Indicator>
                    <ChevronDown />
                  </Select.Indicator>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Popup>
                      <Select.Header>
                        <IconField.Root className="w-full">
                          <Select.Filter
                            as={InputText}
                            value={filterValue}
                            onChange={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) => setFilterValue(e.target.value)}
                            className="w-full"
                          />
                          <IconField.Inset>
                            <Search />
                          </IconField.Inset>
                        </IconField.Root>
                      </Select.Header>
                      <Select.List style={{ maxHeight: "14rem" }}>
                        {filteredUsers.map((user, index) => (
                          <Select.Option
                            key={user.id}
                            index={index}
                            uKey={user.id}
                          >
                            <div className="flex items-center gap-2">
                              <span>{user.fullName}</span>
                            </div>
                          </Select.Option>
                        ))}
                      </Select.List>
                      <Select.Empty className="text-sm">
                        No se encontraron usuarios
                      </Select.Empty>
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row lg:pb-0.5">
              <Button
                type="button"
                severity="secondary"
                variant="outlined"
                onClick={allPosts}
                className="gap-2"
              >
                <Times />
                Limpiar
              </Button>

              <Dialog.Root>
                <Dialog.Trigger as={Button} className="gap-2">
                  + Nuevo Post
                </Dialog.Trigger>
                <PostForm tags={tagsList} onPostCreated={handlePostCreated} />
              </Dialog.Root>
            </div>
          </div>
        </section>

        <DataTable.Root
          className="overflow-hidden rounded-xl border border-surface-200 bg-surface-0 shadow-sm dark:border-surface-700 dark:bg-surface-900"
          stripedRows
          data={visiblePosts}
          dataKey="id"
          paginator
          page={page}
          rows={rowsPerPage}
          editMode="row"
          editingKeys={editingKeys}
          scrollable
          scrollHeight="475px"
          onEditingKeysChange={handleEditingKeysChange}
          onRowEditSave={handleRowEditSave}
          onRowEditCancel={handleRowEditCancel}
          onPageChange={(e: UseDataTablePageEvent) => setPage(e.page)}
        >
          <DataTable.TableContainer>
            <DataTable.Table style={{ minWidth: "50rem" }}>
              <DataTable.THead>
                <DataTable.THeadRow>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>ID</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>Título</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>Usuario</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>Tags</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>Reacciones</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell>
                    <DataTable.THeadTitle>Acciones</DataTable.THeadTitle>
                  </DataTable.THeadCell>
                </DataTable.THeadRow>
              </DataTable.THead>
              <DataTable.TBody>
                {({ item, index }: { item: Post; index: number }) => (
                  <DataTable.Row key={item.id}>
                    <DataTable.Cell>{item.id}</DataTable.Cell>
                    <DataTable.Cell>{item.title}</DataTable.Cell>
                    <DataTable.Cell>
                      {getUserFullName(item.userId)}
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <DataTable.CellEditor field="tags" rowIndex={index} rowData={item}>
                        <DataTable.CellEditorDisplay>
                          <div className="flex flex-wrap gap-2">
                            {item.tags.map(tag => (
                              <span
                                key={tag}
                                className={`rounded-full px-3 py-1 text-xs font-medium ${getTagColor(tag)}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </DataTable.CellEditorDisplay>
                        <DataTable.CellEditorContent>
                          <RowTagsEditor
                            post={item}
                            tagsList={tagsList}
                            onTagsChange={setDraftTags}
                          />
                        </DataTable.CellEditorContent>
                      </DataTable.CellEditor>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <div className="flex items-center gap-4">
                        <span
                          className="inline-flex items-center gap-1 text-green-600"
                          aria-label={`${item.reactions.likes} likes`}
                        >
                          <ThumbsUp />
                          {item.reactions.likes}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 text-red-600"
                          aria-label={`${item.reactions.dislikes} dislikes`}
                        >
                          <ThumbsDown />
                          {item.reactions.dislikes}
                        </span>
                      </div>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <div className="flex gap-1">
                        <DataTable.RowEditor
                          rowKey={item.id}
                          rowData={item}
                          rowIndex={index}
                        >

                          <DataTable.RowEditorInit
                            as={Button}
                            variant="text"
                            severity="secondary"
                          >
                            <Pencil />
                          </DataTable.RowEditorInit>

                          <DataTable.RowEditorSave
                            as={Button}
                            variant="text"
                            severity="success"
                          >
                            <Check />
                          </DataTable.RowEditorSave>

                          <DataTable.RowEditorCancel
                            as={Button}
                            variant="text"
                            severity="danger"
                          >
                            <Times />
                          </DataTable.RowEditorCancel>
                        </DataTable.RowEditor>

                        {!editingKeys[item.id] && (
                          <Button className="bg-transparent! border-transparent!" onClick={() => deletePost(item.id)}>
                            <Trash className="text-red-500" />
                          </Button>
                        )}
                      </div>
                    </DataTable.Cell>
                  </DataTable.Row>
                )}
              </DataTable.TBody>
            </DataTable.Table>
          </DataTable.TableContainer>

          <DataTable.Pagination>
            {({
              page: currentPage,
              rows,
              totalRecords,
              onPageChange,
            }: DataTablePaginationInstance) => (
              <div className="flex items-center justify-between gap-3 border-t border-surface-200 bg-surface-0 px-4 py-3 dark:border-surface-700 dark:bg-surface-900">
                <span className="text-sm text-surface-500 dark:text-surface-400">
                  {totalRecords} posts
                </span>

                <Paginator.Root
                  page={currentPage + 1}
                  total={totalRecords}
                  itemsPerPage={rows}
                  onPageChange={(e: PaginatorRootChangeEvent) => {
                    if (e.originalEvent)
                      onPageChange(e.originalEvent, e.value - 1)
                  }}
                >
                  <Paginator.Content>
                    <Paginator.First>
                      <AngleDoubleLeft />
                    </Paginator.First>
                    <Paginator.Prev>
                      <AngleLeft />
                    </Paginator.Prev>
                    <Paginator.Pages>
                      {({ paginator }: PaginatorPagesInstance) =>
                        paginator?.pages.map((p, index) =>
                          p.type === "page" ? (
                            <Paginator.Page key={index} value={p.value} />
                          ) : (
                            <Paginator.Ellipsis key={index}>
                              <EllipsisH />
                            </Paginator.Ellipsis>
                          ),
                        )
                      }
                    </Paginator.Pages>
                    <Paginator.Next>
                      <AngleRight />
                    </Paginator.Next>
                    <Paginator.Last>
                      <AngleDoubleRight />
                    </Paginator.Last>
                  </Paginator.Content>
                </Paginator.Root>

                <Menu.Root>
                  <Menu.Trigger className="flex items-center text-white gap-2 rounded-md! px-3! py-2! text-sm! hover:cursor-pointer!">
                    Filas: {rowsPerPage}
                    <AngleUp />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner
                      side="top"
                      align="end"
                      sideOffset={8}
                      flip={false}
                    >
                      <Menu.Popup className="min-w-24">
                        <Menu.List>
                          {ROWS_OPTIONS.map(option => (
                            <Menu.Item
                              key={option}
                              onSelect={() => {
                                setRowsPerPage(option)
                                setPage(0)
                              }}
                            >
                              {option}
                            </Menu.Item>
                          ))}
                        </Menu.List>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.Root>
              </div>
            )}
          </DataTable.Pagination>
        </DataTable.Root>
      </main>
    </TagsSelectionContext.Provider>
  )
}

export default PostsView
