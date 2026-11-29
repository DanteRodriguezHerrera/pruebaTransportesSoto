import { dummyApi } from "../dummy.api"

export const getAllTags = async() => {
    const { data } = await dummyApi.get(
        '/posts/tag-list'
    )

    return data;
}