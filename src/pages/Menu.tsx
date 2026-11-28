'use client';
import { SignOut } from '@primeicons/react/sign-out';
import { User } from '@primeicons/react/user';
import { Avatar } from '@primereact/ui/avatar';
import { Menu } from '@primereact/ui/menu';
import { useEffect, useState } from 'react';

import { useNavigate } from 'react-router';
import { getUser } from '../Services/AuthServices/GetAuthUser';
import type { IUser } from '../interfaces/user.interface';
import { getNewToken } from '../Services/AuthServices/PostGetNewToken';
import { useAppSelector } from '../app/hooks';

export default function MainMenu() {

    const navigate = useNavigate();
    
    const [userInfo, setUserInfo] = useState<IUser | null>(null);

    // const { accessToken, refreshToken } = useAppSelector(state => state.auth)
    

    useEffect(() => {
        checkUserInfo();
        refreshSession();
    }, [])
    
    const checkUserInfo = async() => {
        const user = await getUser();
        setUserInfo(user);
    }

    const refreshSession = async() => {
        let rf = localStorage.getItem('refreshToken');
        if(rf) {
            const newToken = await getNewToken(rf);
        }

    }

    const initials = userInfo
        ? `${userInfo.firstName.charAt(0)}${userInfo.lastName.charAt(0)}`.toUpperCase()
        : '';

    const logout = () => {
        localStorage.clear();
        navigate("/");
    }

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
                                                <Menu.Item className="gap-3! px-3! py-2.5! text-lg! [&_svg]:size-6!" onSelect={logout}>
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
