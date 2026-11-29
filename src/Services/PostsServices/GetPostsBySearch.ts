import type { IPost } from "../../interfaces/posts.interface";
import { dummyApi } from "../dummy.api";

export const getAllPostsBySearch = async(userInput: string) : Promise<IPost> => {
    const { data } = await dummyApi.get<IPost>(
        `/posts/search?q=${userInput}`
    )

    return data;
}