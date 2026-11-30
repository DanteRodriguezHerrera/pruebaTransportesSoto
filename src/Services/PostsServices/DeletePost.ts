import type { DeletedPost } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api"

export const deletePost = async(postId: number) : Promise<DeletedPost> => {
    const { data } = await dummyApi.delete<DeletedPost>(
        `posts/${postId}`
    )

    return data;
}