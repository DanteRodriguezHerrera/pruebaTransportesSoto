import type { Post, IPostForm } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api";


export const createNewPost = async(postInfo: IPostForm) : Promise<Post> => {
    const { data } = await dummyApi.post<Post>(
        '/posts/add',
        {
            title: postInfo.title,
            body: postInfo.body,
            tags: postInfo.tags,
            userId: postInfo.userId,
            reactions: {
                likes: 0,
                dislikes: 0
            },
            views: 0
        }
    )

    return data;
}