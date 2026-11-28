import axios, { type InternalAxiosRequestConfig } from "axios";

export const dummyApi = axios.create({
    baseURL: "https://dummyjson.com/"
})

dummyApi.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if(token) {
        config.headers.set("Authorization", `Bearer ${token}`)
    }

    return config;
})