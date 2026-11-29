import type { Users } from "../../interfaces/user.interface"
import { dummyApi } from "../dummy.api"

export const getAllUsers = async (): Promise<Users> => {
  const { data } = await dummyApi.get<Users>("/users?limit=0")

  return data
}
