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
            // Se refresca al entrar (token aún vigente) y también si /auth/me
            // responde 401 porque ya expiró.
            const refreshed = await refreshSession()
            if (refreshed) await loadUserInfo()
        }

        restoreSession()
    }, [])

    const initials = userInfo
        ? `${userInfo.firstName.charAt(0)}${userInfo.lastName.charAt(0)}`.toUpperCase()
        : '';

    return (
        <div className='w-full flex justify-center'>
            <div className='w-15/16 bg-blue-300 flex justify-between rounded-4xl m-4'>
                <section></section>
                
                <section>
                    <h1>
                        Posts
                    </h1>
                </section>
                
                <section>
                    <Menu.Root>
                            <Menu.Trigger className="rounded-full! hover:cursor-pointer!">
                                <Avatar.Root shape="circle" size="xlarge" className="bg-primary text-primary-contrast font-semibold">
                                    <Avatar.Image src={userInfo?.image} />
                                    <Avatar.Fallback>{initials}</Avatar.Fallback>
                                </Avatar.Root>
                            </Menu.Trigger>
                            <Menu.Portal>
                                <Menu.Positioner align="end" sideOffset={8}>
                                    <Menu.Popup className="w-56">
                                        <div className="flex items-center gap-3 p-3">
                                            <Avatar.Root shape="circle" size="xlarge" className="bg-primary text-primary-contrast font-semibold shrink-0">
                                                <Avatar.Image src={userInfo?.image} />
                                                <Avatar.Fallback>{initials}</Avatar.Fallback>
                                            </Avatar.Root>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-sm font-medium text-surface-900 dark:text-surface-0 truncate">
                                                    {userInfo ? `${userInfo.firstName} ${userInfo.lastName}` : ''}
                                                </span>
                                                <span className="text-xs text-surface-500 dark:text-surface-400 truncate">{userInfo?.email}</span>
                                            </div>
                                        </div>
                                        <Menu.Separator />
                                        <Menu.List>
                                            <Menu.Group>
                                                <Menu.Item className="gap-3! px-3! py-2.5! text-lg! [&_svg]:size-6!">
                                                    <User />
                                                    Perfil
                                                </Menu.Item>
                                            </Menu.Group>
                                            <Menu.Separator />
                                            <Menu.Group>
                                                <Menu.Item className="gap-3! px-3! py-2.5! text-lg! [&_svg]:size-6!" onSelect={endSession}>
                                                    <SignOut />
                                                    Desconectarse
                                                </Menu.Item>
                                            </Menu.Group>
                                        </Menu.List>
                                    </Menu.Popup>
                                </Menu.Positioner>
                            </Menu.Portal>
                        </Menu.Root>
                </section>
            </div>
        </div>
    );
}
