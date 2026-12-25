import * as RadixMenu from '@radix-ui/react-dropdown-menu';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { useRouter } from 'next/router';

export const MenuRoot: React.FC<{
  children?: React.ReactNode;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}> = ({ isOpen, setIsOpen, ...props }) => {
  return (
    <RadixMenu.Root open={isOpen} onOpenChange={() => setIsOpen(!isOpen)}>
      {props.children}
    </RadixMenu.Root>
  );
};

export const MenuTrigger: React.FC<React.PropsWithChildren> = (props) => {
  return (
    <RadixMenu.Trigger className='group focus:outline-none focus:ring-transparent'>
      {props.children}
    </RadixMenu.Trigger>
  );
};

export const MenuContent: React.FC<{
  children?: React.ReactNode;
  isOpen: boolean;
  side?: 'right' | 'top' | 'bottom' | 'left';
}> = ({ isOpen, side, ...props }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <RadixMenu.Content
          sideOffset={10}
          asChild
          side={side || 'bottom'}
          forceMount
          align='start'
          className='block max-h-[400px] !w-full !max-w-lg overflow-y-scroll rounded border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-black'>
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.1,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              transition: {
                duration: 0.2,
              },
            }}
            transition={{
              type: 'spring',
              duration: 0.2,
            }}>
            {props.children}
          </motion.div>
        </RadixMenu.Content>
      )}
    </AnimatePresence>
  );
};

export const MenuItem: React.FC<{
  children?: React.ReactNode;
  className?: string;
  callBack?: () => void;
  link?: string;
}> = ({ className, callBack, link, ...props }) => {
  const router = useRouter();
  const open = () => {
    if (!link) return;
    if (link.startsWith('/')) router.push(link);
    else window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <RadixMenu.Item
        onSelect={callBack || open}
        className={clsx(
          'cursor-pointer px-5 py-2 pr-10 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none hover:dark:bg-gray-800 focus:dark:bg-gray-800',
          className,
        )}>
        {props.children}
      </RadixMenu.Item>
    </>
  );
};

export const MenuSeparator: React.FC = () => {
  return <RadixMenu.Separator className='h-px bg-gray-200 dark:bg-gray-600' />;
};
