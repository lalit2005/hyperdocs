import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

const ProtectedRoute: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace(`/login?redirectTo=${encodeURIComponent(router.asPath)}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return status === 'authenticated' ? <>{children}</> : null;
};

export default ProtectedRoute;
