import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";

import type ICredentials from "../../../interfaces/credentials.interface";
import { checkCredentials } from "../../../Services/AuthServices/PostLogin";

type AuthState = {
    accessToken: string;
    refreshToken: string;
    isLoading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    accessToken: '',
    refreshToken: '',
    isLoading: false,
    error: null,
};

export const loginAction = createAsyncThunk(
    "auth/login",
    async (credentials: ICredentials) => {
        try {
            const response = await checkCredentials(credentials);

            localStorage.setItem("accessToken", response.accessToken);
            localStorage.setItem("refreshToken", response.refreshToken);

            return response;
        } catch (error) {
            const message = isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message ?? "Credenciales incorrectas, intenta de nuevo."
                : "No se pudo iniciar sesión, intenta de nuevo.";

            return message;
        }
    }
);

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        authenticateUser: (_state, _action) => {

        },
        refreshSession: (_state, _action) => {

        }
    },
    extraReducers: builder => {
        builder
            .addCase(loginAction.pending, state => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginAction.fulfilled, (state, action) => {
                state.isLoading = false;

                if (typeof action.payload === "string") {
                    state.error = action.payload;
                    return;
                }

                state.error = null;
                state.accessToken = action.payload.accessToken;
                state.refreshToken = action.payload.refreshToken;
            })
            .addCase(loginAction.rejected, state => {
                state.isLoading = false;
                state.error = "No se pudo iniciar sesión, intenta de nuevo.";
            });
    }
})

export const { authenticateUser, refreshSession } = authSlice.actions;

export default authSlice.reducer
