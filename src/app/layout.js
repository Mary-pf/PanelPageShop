// import "./complete-profile/complete.css"; 
import './globals.css';
import 'animate.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

import Script from 'next/script';

import { LoadingProvider } from "@/context/LoadingContext";
import { UserProvider } from "@/context/UserContext";
import GlobalLayoutClient from "@/components/GlobalLayoutClient";
import { QuizProvider } from '@/context/QuizContext';
import { CartProvider } from '@/context/CartContext';
import { TokenProvider } from '@/context/TokenContext';
import { AuthProvider } from '@/context/AuthContext';
import NetworkStatusAlert from '@/components/NetworkStatusAlert';
import { GlobalUIProvider } from '@/context/GlobalUIContext';

// import { BoughtTestsProvider } from '@/context/BoughtTestsContext';

export const metadata = {
  title: 'BrainTest',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="icon" type="image/png" sizes="32x32" href="/1002832829.png" />
<link rel="shortcut icon" href="/1002832829.png" />
        {/* <link
          href="https://fonts.googleapis.com/css2?family=Vazir&display=swap"
          rel="stylesheet"
        /> */}
      </head>
      <body>
               <GlobalUIProvider>
            <AuthProvider>
        <UserProvider>
          <LoadingProvider>
              <CartProvider>
            <QuizProvider>
                <TokenProvider>
                  <GlobalLayoutClient>
                     <NetworkStatusAlert />
                    {children}
                    </GlobalLayoutClient>
                </TokenProvider>
            </QuizProvider>
              </CartProvider>
          </LoadingProvider>
        </UserProvider>
            </AuthProvider>
               </GlobalUIProvider>

        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/wow/1.1.2/wow.min.js"
          strategy="afterInteractive"
        />
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}