// React Imports
import { useEffect, useState } from 'react';
import { Controller, useForm, type SubmitHandler } from "react-hook-form"

// Interfaces
import type { IPostForm } from '../../../interfaces/posts.interface';

// API calls
import { getAllTags } from '../../../Services/PostsServices/GetAllPostsTags';
import { createNewPost } from '../../../Services/PostsServices/CreateNewPost';

// Tags Autocomplete
import { TagsAutocomplete } from '../PostsView/TagsAutocomplete';
import { TagsSelectionContext } from '../PostsView/TagsSelectionContext';

// Prime React
import { Times } from '@primeicons/react/times';
import { Button } from '@primereact/ui/button';
import { Dialog } from '@primereact/ui/dialog';
import { InputText } from '@primereact/ui/inputtext';
import { Label } from '@primereact/ui/label';
import { Textarea } from '@primereact/ui/textarea';


export const PostForm = () => {

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IPostForm>();

  const [tagsList, setTagsList] = useState<string[]>([]);

  useEffect(() => {
    getAllTags().then(setTagsList);
  }, []);

  const onSubmit: SubmitHandler<IPostForm> = async(data) => {

    // const response = await createNewPost(data);
    // console.log(response);

  }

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
                                render={({field}) => <Textarea rows={5} cols={30} defaultValue="" {...field} />}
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
                                    <TagsAutocomplete tagsList={tagsList} />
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
