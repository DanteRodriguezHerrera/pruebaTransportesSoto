import type { Post, UpdatePostForm } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api";

export const editPost = async(postId: number, postInfo: UpdatePostForm) : Promise<Post> => {
    const { data } = await dummyApi.put<Post>(
        `posts/${postId}`,
        {
            postInfo
        }
    )

    return data;
}