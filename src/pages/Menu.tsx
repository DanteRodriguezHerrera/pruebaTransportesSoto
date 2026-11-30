'use client';
import { SignOut } from '@primeicons/react/sign-out';
import { User } from '@primeicons/react/user';
import { Avatar } from '@primereact/ui/avatar';
import { Menu } from '@primereact/ui/menu';
import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';

import { useNavigate } from 'react-router';
import { getUser } from '../Services/AuthServices/GetAuthUser';
import type { IUser } from '../interfaces/user.interface';
import { useAppDispatch } from '../app/hooks';
import { logout, refreshTokenAction } from './Login/AuthReducer/authSlice';

export default function MainMenu() {

    const navigate = useNavigate();
    
    const [userInfo, setUserInfo] = useState<IUser | null>(null);

    const dispatch = useAppDispatch()
    const sessionRestored = useRef(false)

    const endSession = () => {
        dispatch(logout())
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        navigate('/')
    }

    const refreshSession = async() => {
        const refreshToken = localStorage.getItem('refreshToken')
        if (!refreshToken) {
            endSession()
            return false
        }

        const result = await dispatch(refreshTokenAction(refreshToken)).unwrap()
        if (typeof result === 'string') {
            endSession()
            return false
        }

        return true
    }

    const loadUserInfo = async(canRefresh = true) => {
        try {
            const user = await getUser()
            setUserInfo(user)
        } catch (error) {
            const expired = isAxiosError(error) && error.response?.status === 401

            if (canRefresh && expired) {
                const refreshed = await refreshSession()
                if (refreshed) await loadUserInfo(false)
                return
            }

            endSession()
        }
    }

    useEffect(() => {
        if (sessionRestored.current) return
        sessionRestored.current = true

        const restoreSession = async() => {
            const refreshed = await refreshSession()
            if (refreshed) await loadUserInfo()
        }

        restoreSession()
    }, [])

    const initials = userInfo
        ? `${userInfo.firstName.charAt(0)}${userInfo.lastName.charAt(0)}`.toUpperCase()
        : '';

    return (
        <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
                        P
                    </div>
                    <div className="leading-tight">
                        <p className="text-sm font-semibold text-slate-900">Posts</p>
                        <p className="text-xs text-slate-500">Panel de publicaciones</p>
                    </div>
                </div>

                <Menu.Root>
                    <Menu.Trigger className="rounded-full! ring-1 ring-slate-200 transition hover:ring-blue-300">
                        <Avatar.Root shape="circle" size="large" className="bg-linear-to-br from-blue-600 to-indigo-600 font-semibold text-white">
                            <Avatar.Image src={userInfo?.image} />
                            <Avatar.Fallback>{initials}</Avatar.Fallback>
                        </Avatar.Root>
                    </Menu.Trigger>
                    <Menu.Portal>
                        <Menu.Positioner align="end" sideOffset={8}>
                            <Menu.Popup className="w-64 rounded-xl border border-slate-200 p-1 shadow-xl">
                                <div className="flex items-center gap-3 p-3">
                                    <Avatar.Root shape="circle" size="large" className="bg-linear-to-br from-blue-600 to-indigo-600 font-semibold text-white shrink-0">
                                        <Avatar.Image src={userInfo?.image} />
                                        <Avatar.Fallback>{initials}</Avatar.Fallback>
                                    </Avatar.Root>
                                    <div className="flex min-w-0 flex-col">
                                        <span className="truncate text-sm font-medium text-slate-900">
                                            {userInfo ? `${userInfo.firstName} ${userInfo.lastName}` : ''}
                                        </span>
                                        <span className="truncate text-xs text-slate-500">{userInfo?.email}</span>
                                    </div>
                                </div>
                                <Menu.Separator />
                                <Menu.List>
                                    <Menu.Group>
                                        <Menu.Item className="gap-3! px-3! py-2! text-sm! [&_svg]:size-4!" onSelect={endSession}>
                                            <SignOut />
                                            Desconectarse
                                        </Menu.Item>
                                    </Menu.Group>
                                </Menu.List>
                            </Menu.Popup>
                        </Menu.Positioner>
                    </Menu.Portal>
                </Menu.Root>
            </div>
        </header>
    );
}
