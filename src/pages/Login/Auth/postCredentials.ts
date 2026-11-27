import { dummyApi } from "../../../Services/dummy.api"
import type ICredentials from "../../../interfaces/credentials.interface"

export const checkCredentials = async( credentials: ICredentials) => {
    try {
        const {data} = await dummyApi.post(
            '/user/login',
            {
                "username": credentials.username, 
                "password": credentials.password
            }
        )
    
        return data;
    } catch (error) {
        return error
    }
}