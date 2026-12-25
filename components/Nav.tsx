import Link from 'next/link';
import Logo from './Logo';
import { useSession } from 'next-auth/react';
import { Menu } from 'react-feather';
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from './ui/Menu';
import { useState } from 'react';

const Nav = () => {
  const { data, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <nav className='sticky top-0 z-50 mb-20 bg-white/70 shadow-sm backdrop-blur-md dark:bg-black/70'>
      <div className='flex items-center justify-between px-5'>
        <div>
          <Logo />
        </div>
        <div>
          <div className='block md:hidden'>
            <MenuRoot isOpen={isOpen} setIsOpen={setIsOpen}>
              <MenuTrigger>
                <div>
                  <Menu className='my-4 inline-block p-1' size={30} />
                </div>
                <MenuContent isOpen={isOpen}>
                  <MenuItem link='/hyperdocs/docs'>Docs</MenuItem>
                  <MenuItem link='/showcase'>Showcase</MenuItem>
                  <MenuItem link='/hyperdocs/blog'>Blog</MenuItem>
                  <MenuItem className='hidden md:block' link='/login'>
                    Login
                  </MenuItem>
                  {status === 'unauthenticated' || status === 'loading' ? (
                    <MenuItem link='/signup'>Sign up</MenuItem>
                  ) : (
                    <MenuItem link='/dashboard'>Dashboard</MenuItem>
                  )}
                </MenuContent>
              </MenuTrigger>
            </MenuRoot>
          </div>
          <ul className='hidden space-x-10 py-7 md:block'>
            <Link
              href='/hyperdocs/docs'
              className='opacity-60 transition-all hover:opacity-100'>
              Docs
            </Link>
            <Link
              href='/showcase'
              className='opacity-60 transition-all hover:opacity-100'>
              Showcase
            </Link>
            <Link
              href='/hyperdocs/blog'
              className='opacity-60 transition-all hover:opacity-100'>
              Blog
            </Link>
            <Link
              href='/login'
              className='opacity-60 transition-all hover:opacity-100'>
              Login
            </Link>
            {status === 'unauthenticated' || status === 'loading' ? (
              <Link href='/signup' className='text-invert rounded px-4 py-2'>
                Sign Up
              </Link>
            ) : (
              <Link href='/dashboard' className='text-invert rounded px-4 py-2'>
                Dashboard
              </Link>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
