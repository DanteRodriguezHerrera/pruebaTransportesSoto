import type { IRefreshSessionResponse } from "../../interfaces/credentials.interface";
import { dummyApi } from "../dummy.api"


export const getNewToken = async(refreshToken: string) : Promise<IRefreshSessionResponse> => {
    const { data } = await dummyApi.post<IRefreshSessionResponse>(
        '/auth/refresh',
        {
            refreshToken
        }
    )

    return data;
}