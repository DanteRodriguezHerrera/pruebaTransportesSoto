import type { Post, IPostForm } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api";


export const createNewPost = async(postInfo: IPostForm) : Promise<Post> => {
    console.log(postInfo)
    const { data } = await dummyApi.post<Post>(
        '/posts/add',
        {
            postInfo,
            reactions: {
                likes: 0,
                dislikes: 0
            },
            views: 0
        }
    )

    return data;
}