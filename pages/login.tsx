import PrimaryLayout from '@/layouts/PrimaryLayout';
import { RedirectToDashboard } from '@/lib/redirect';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import { GitHub } from 'react-feather';

const Login = () => {
  const { query } = useRouter();
  const redirectTo =
    typeof query.redirectTo === 'string' &&
    /^\/(?![/\\])/.test(query.redirectTo)
      ? query.redirectTo
      : '/dashboard';
  return (
    <PrimaryLayout title='Login to your account'>
      <RedirectToDashboard />
      <div className='text-center'>
        <button
          onClick={() =>
            signIn('github', {
              callbackUrl: `${redirectTo}`,
            })
          }
          className='text-invert mt-10 rounded px-5 py-2 text-lg hover:opacity-90'>
          <GitHub className='mr-2 inline-block' /> Sign in with GitHub
        </button>
      </div>
    </PrimaryLayout>
  );
};

export default Login;
