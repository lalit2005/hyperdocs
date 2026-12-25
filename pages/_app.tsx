import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { ThemeProvider } from 'next-themes';
import { SessionProvider } from 'next-auth/react';
import { SWRConfig } from 'swr';
import Head from 'next/head';
import { Toaster } from 'react-hot-toast';
import { NextSeo } from 'next-seo';
import { BASE_URL } from '@/lib/base-url';

function MyApp({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  return (
    <div>
      <NextSeo
        title='Hyperdocs'
        description='Easiest way to build your own documentation website without any config'
        openGraph={{
          url: BASE_URL,
          title: 'Hyperdocs',
          description:
            'Easiest way to build your own documentation website without any config',
          images: [
            {
              url: `${BASE_URL}/ogimage.png`,
            },
          ],
        }}
        twitter={{
          cardType: 'summary_large_image',
          handle: '@lalit2005',
        }}
      />
      <Head>
        <meta
          name='google-site-verification'
          content='efSV_Sii9i2ClwuhUYhHEZHngS_jvev18w_xD4PayEg'
        />
        <title>Hyperdocs - Documentation made easy</title>
        <link rel='shortcut icon' href='/favicon.png' type='image/x-icon' />
      </Head>
      <SessionProvider session={session}>
        <SWRConfig
          value={{
            fetcher: async (url) => {
              const res = await fetch(url);
              if (!res.ok) throw new Error(`Request failed: ${res.status}`);
              return res.json();
            },
          }}>
          <ThemeProvider attribute='class'>
            <Component {...pageProps} />
            <Toaster position='bottom-left' />
          </ThemeProvider>
        </SWRConfig>
      </SessionProvider>
    </div>
  );
}

export default MyApp;
