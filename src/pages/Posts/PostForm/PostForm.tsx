// React Imports
import { useEffect, useState } from 'react';
import { Controller, useForm, type SubmitHandler } from "react-hook-form"

// Interfaces
import type { IPostForm, Post } from '../../../interfaces/posts.interface';

// API calls
import { createNewPost } from '../../../Services/PostsServices/CreateNewPost';
import { getUser } from '../../../Services/AuthServices/GetAuthUser';

// Tags Autocomplete
import { TagsAutocomplete } from '../PostsView/TagsAutocomplete';
import { TagsSelectionContext } from '../PostsView/TagsSelectionContext';

// Prime React
import { Times } from '@primeicons/react/times';
import { Button } from '@primereact/ui/button';
import { Dialog, useDialogContext } from '@primereact/ui/dialog';
import { InputText } from '@primereact/ui/inputtext';
import { Label } from '@primereact/ui/label';
import { Textarea } from '@primereact/ui/textarea';

interface PostFormProps {
  tags?: string[],
  onPostCreated?: (post: Post) => void
}

export const PostForm = ({ tags = [], onPostCreated } : PostFormProps) => {

  const dialog = useDialogContext()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IPostForm>({
    defaultValues: {
      title: '',
      body: '',
      tags: [],
    },
  });

  const [userId, setUserId] = useState<number>(0)

  const getUserId = async() => {
    const user = await getUser()
    setUserId(user.id)
  }

  const onSubmit: SubmitHandler<IPostForm> = async(data) => {
    const postInfo: IPostForm = {
      ...data,
      userId,
      tags: data.tags ?? [],
    }

    try {
      const response = await createNewPost(postInfo);
      onPostCreated?.(response);
      reset();
      dialog?.close?.();
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    getUserId();
  }, [])

  return (
    <div className="flex justify-center">
      <Dialog.Portal>
        <Dialog.Backdrop className="backdrop-blur-sm" />
        <Dialog.Positioner>
          <Dialog.Popup className="w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 shadow-2xl">
            <Dialog.Header className="border-b border-slate-100 px-6 py-4">
              <Dialog.Title className="flex flex-col gap-0.5">
                <span className="text-lg font-semibold text-slate-900">Nuevo post</span>
                <span className="text-xs font-normal text-slate-500">
                  Completa los datos para crear una publicación
                </span>
              </Dialog.Title>
              <Dialog.HeaderActions>
                <Dialog.Close as={Button} rounded variant="text" iconOnly>
                  <Times />
                </Dialog.Close>
              </Dialog.HeaderActions>
            </Dialog.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Dialog.Content className="px-6 py-5">
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="post-title" className="text-sm font-medium text-slate-700">
                      Título
                    </Label>
                    <Controller
                      name="title"
                      control={control}
                      rules={{ required: true, maxLength: 80 }}
                      render={({ field }) => (
                        <InputText
                          id="post-title"
                          maxLength={80}
                          placeholder="Escribe un título claro"
                          {...field}
                        />
                      )}
                    />
                    {errors.title && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errors.title.type === "required"
                          ? "Título requerido"
                          : "Máximo 80 caracteres"}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="post-body" className="text-sm font-medium text-slate-700">
                      Contenido
                    </Label>
                    <Controller
                      name="body"
                      control={control}
                      rules={{ required: true, maxLength: 500 }}
                      render={({ field }) => (
                        <Textarea
                          id="post-body"
                          rows={5}
                          maxLength={500}
                          placeholder="¿Qué quieres publicar?"
                          {...field}
                        />
                      )}
                    />
                    {errors.body && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errors.body.type === "required"
                          ? "Contenido no puede estar vacío"
                          : "Máximo 500 caracteres"}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="post-tags" className="text-sm font-medium text-slate-700">
                      Tags
                    </Label>
                    <Controller
                      name="tags"
                      control={control}
                      render={({ field }) => (
                        <TagsSelectionContext.Provider
                          value={{
                            selectedTags: field.value ?? [],
                            setSelectedTags: value =>
                              field.onChange(
                                typeof value === "function"
                                  ? value(field.value ?? [])
                                  : value,
                              ),
                          }}
                        >
                          <TagsAutocomplete tagsList={tags} />
                        </TagsSelectionContext.Provider>
                      )}
                    />
                    <p className="text-xs text-slate-400">
                      Selecciona una o varias etiquetas para clasificar el post.
                    </p>
                  </div>
                </div>
              </Dialog.Content>

              <Dialog.Footer className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
                <Dialog.Close
                  as={Button}
                  severity="secondary"
                  variant="outlined"
                  disabled={isSubmitting}
                >
                  Cancelar
                </Dialog.Close>
                <Button type="submit" disabled={isSubmitting} className="min-w-24">
                  {isSubmitting ? "Guardando..." : "Guardar"}
                </Button>
              </Dialog.Footer>
            </form>
          </Dialog.Popup>
        </Dialog.Positioner>
      </Dialog.Portal>
    </div>
  )
}

export default PostForm;
