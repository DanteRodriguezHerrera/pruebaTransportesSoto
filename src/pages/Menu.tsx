'use client';
import { Cog } from '@primeicons/react/cog';
import { SignOut } from '@primeicons/react/sign-out';
import { User } from '@primeicons/react/user';
import { Avatar } from '@primereact/ui/avatar';
import { Menu } from '@primereact/ui/menu';

import { useNavigate } from 'react-router';

const menuItemClassName = 'gap-3! px-3! py-2.5! text-lg! [&_svg]:size-6!';

export default function MainMenu() {

    const navigate = useNavigate();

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
                                    <Avatar.Fallback>JD</Avatar.Fallback>
                                </Avatar.Root>
                            </Menu.Trigger>
                            <Menu.Portal>
                                <Menu.Positioner align="end" sideOffset={8}>
                                    <Menu.Popup className="w-56">
                                        <div className="flex items-center gap-3 p-3">
                                            <Avatar.Root shape="circle" size="xlarge" className="bg-primary text-primary-contrast font-semibold shrink-0">
                                                <Avatar.Fallback>JD</Avatar.Fallback>
                                            </Avatar.Root>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-sm font-medium text-surface-900 dark:text-surface-0 truncate">Jane Doe</span>
                                                <span className="text-xs text-surface-500 dark:text-surface-400 truncate">jane@acme.com</span>
                                            </div>
                                        </div>
                                        <Menu.Separator />
                                        <Menu.List>
                                            <Menu.Group>
                                                <Menu.Item className={menuItemClassName}>
                                                    <User />
                                                    Perfil
                                                </Menu.Item>
                                            </Menu.Group>
                                            <Menu.Separator />
                                            <Menu.Group>
                                                <Menu.Item className={menuItemClassName} onSelect={logout}>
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
