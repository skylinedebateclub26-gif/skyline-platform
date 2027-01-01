// Shared head tags and the service worker registration.
//
// The platform is built for students on expensive, intermittent data. Installed
// to a home screen and backed by a service worker, it opens from disk and the
// career match itself computes in the browser, so a student with no signal
// still gets their complete result and the rule behind every route.
import Head from 'next/head';
import { useEffect } from 'react';

export default function SkylineApp({ Component, pageProps }) {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    // Registered after load so it never competes with the first paint, which is
    // the thing a student on a slow connection actually feels.
    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#0E7C8A" />
        <link rel="icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Skyline" />
        <meta name="mobile-web-app-capable" content="yes" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
