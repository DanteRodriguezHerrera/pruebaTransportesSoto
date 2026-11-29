import type { IPost } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api";

export const getAllPost = async() : Promise<IPost> => {
    const { data } = await dummyApi.get<IPost>(
        '/posts?limit=0'
    )

    return data;
}