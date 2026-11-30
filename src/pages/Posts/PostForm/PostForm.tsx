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
    formState: { errors },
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
            <Dialog.Backdrop />
            <Dialog.Positioner>
                <Dialog.Popup style={{ width: '24rem' }}>
                    <Dialog.Header>
                        <Dialog.Title>Edit Profile</Dialog.Title>
                        <Dialog.HeaderActions>
                            <Dialog.Close as={Button} rounded variant="text" iconOnly>
                                <Times />
                            </Dialog.Close>
                        </Dialog.HeaderActions>
                    </Dialog.Header>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <Dialog.Content>
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor="name">Titulo</Label>
                              <Controller
                                name="title"
                                control={control}
                                rules={{ required: true, maxLength: 50 }}
                                render={({field}) => <InputText {...field} />}
                              />
                              {errors.title?.type === "required" && (
                                <p role="alert">Título requerido</p>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor="name">Contenido</Label>
                              <Controller
                                name="body"
                                control={control}
                                rules={{ required: true, maxLength: 50 }}
                                render={({field}) => <Textarea rows={5} cols={30} {...field} />}
                              />
                              {errors.body?.type === "required" && (
                                <p role="alert">Contenido no puede estar vacío</p>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor="tags">Tags</Label>
                              <Controller
                                name="tags"
                                control={control}
                                render={({field}) => (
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
                            </div>
                        </div>

                    </Dialog.Content>

                    <Dialog.Footer>
                        <Dialog.Close as={Button} severity="secondary" variant="outlined">
                            Cancelar
                        </Dialog.Close>
                        <Button type="submit">Guardar</Button>
                    </Dialog.Footer>
                  </form>

                </Dialog.Popup>
            </Dialog.Positioner>
        </Dialog.Portal>
    </div>
  )
}

export default PostForm;
