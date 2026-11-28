import { dummyApi } from "../dummy.api"
import type ICredentials from "../../interfaces/credentials.interface"
import type { ILoginResponse } from "../../interfaces/credentials.interface";

export const checkCredentials = async( credentials: ICredentials) : Promise<ILoginResponse> => {
    const {data} = await dummyApi.post<ILoginResponse>(
        '/user/login',
        {
            "username": credentials.username, 
            "password": credentials.password
        }
    )

    return data;
}