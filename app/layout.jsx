import { Analytics } from '@vercel/analytics/next';
import { StoreProvider } from '@/components/store-provider';
import './globals.css';
export const metadata = {
    title: 'AI-Shopping-Copilot — Shop Smartphones',
    description: 'Shop smartphones from leading brands, browse by budget, and compare phone specs and prices.',
    generator: 'v0.app',
    icons: {
        icon: [
            {
                url: '/icon-light-32x32.png',
                media: '(prefers-color-scheme: light)',
            },
            {
                url: '/icon-dark-32x32.png',
                media: '(prefers-color-scheme: dark)',
            },
            {
                url: '/icon.svg',
                type: 'image/svg+xml',
            },
        ],
        apple: '/apple-icon.png',
    },
};
export const viewport = {
    colorScheme: 'light',
    themeColor: '#f8f9f8',
    userScalable: false,
};
export default function RootLayout({ children, }) {
    return (<html lang="en">
      <body className="antialiased">
        <StoreProvider>
          {children}
          {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_VERCEL_ENV && <Analytics />}
        </StoreProvider>
      </body>
    </html>);
}
