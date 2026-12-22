import { GoogleTagManager } from '@next/third-parties/google';
import dynamic from 'next/dynamic';
import Script from 'next/script';
import { CloudBanner } from '@/component/CloudBanner';
import ConsentBanner from '@/component/ConsentBanner';
import { SiteLayout } from '@/component/SiteLayout';
import { getJsonPreviewProps } from '@/utils/getJsonPreviewProps';
import data from '../content/siteConfig.json';
import StyledComponentsRegistry from '../lib/registry';
import '../styles/tailwind.css';
import './global.css';
import { TailwindIndicator } from '@/component/util/TailwindIndicator';
import { MODE_SCRIPT } from './design/mode';

/** A shared preview link opts in before paint without reading guide storage. */
const HOME_PREVIEW_SCRIPT = `
  if (location.pathname === '/' && new URLSearchParams(location.search).get('theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
`;

const TinaChatBot = dynamic(() => import('../components/TinaChatBot'), {
  ssr: false,
});

export const metadata = {
  title: {
    template: `%s`,
    default: data.seoDefaultTitle,
  },
  description: data.description,
  icons: {
    icon: '/favicon/favicon.ico',
  },
  openGraph: {
    title: data.seoDefaultTitle,
    description: data.description,
    url: data.siteUrl,
    images: [
      {
        url: 'https://tina.io/img/tina-og.png',
        width: 1200,
        height: 628,
        alt: 'Tina - The Markdown CMS',
      },
    ],
  },
  twitter: {
    title: data.seoDefaultTitle,
    description: data.description,
    card: 'summary_large_image',
    site: data.social.twitterHandle,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const previewProps = await getJsonPreviewProps(
    'content/footer/Master-Footer.json',
  );
  const footerData = previewProps.props.file.data;

  return (
    // Apply the guide preference or explicit homepage preview before paint.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed script with no interpolated user input
          dangerouslySetInnerHTML={{
            __html: HOME_PREVIEW_SCRIPT + MODE_SCRIPT,
          }}
        />
        <meta name="theme-color" content="#E6FAF8" />
        <link rel="alternate" type="application/rss+xml" href="/rss.xml" />
      </head>
      <body>
        <StyledComponentsRegistry>
          <meta name="googlebot" content="index,follow" />
          <meta name="robots" content="index,follow" />
          <noscript>
            <iframe
              title="Google Tag Manager"
              src={`https://www.googletagmanager.com/ns.html?id=${process.env.SSW_GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
          <CloudBanner />
          <ConsentBanner />
          <TinaChatBot />
          <SiteLayout footerData={footerData}>{children}</SiteLayout>
          <TailwindIndicator />
        </StyledComponentsRegistry>
        <Script
          id="hs-script-loader"
          strategy="afterInteractive"
          src="//js-eu1.hs-scripts.com/25605879.js"
        />
        <GoogleTagManager gtmId={process.env.SSW_GTM_ID || ''} />

        <Script
          id="hotjar"
          strategy="afterInteractive"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: <TODO>
          dangerouslySetInnerHTML={{
            __html: `
              (function(h,o,t,j,a,r){
                h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
                h._hjSettings={hjid:5190939,hjsv:6};
                a=o.getElementsByTagName('head')[0];
                r=o.createElement('script');r.async=1;
                r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
                a.appendChild(r);
              })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
            `,
          }}
        />

        <script
          type="text/javascript"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: <TODO>
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "pepjushhm5");
            `,
          }}
        />
      </body>
    </html>
  );
}
