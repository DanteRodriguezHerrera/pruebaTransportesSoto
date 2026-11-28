import type { IUser } from "../../interfaces/user.interface";
import { dummyApi } from "../dummy.api"


export const getUser = async() : Promise<IUser> => {
    const { data } = await dummyApi.get<IUser>(
        '/auth/me',
    )

    return data;
}