import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export const RedirectToDashboard = () => {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return null;
};
