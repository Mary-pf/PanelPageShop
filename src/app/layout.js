import './globals.css';
import 'animate.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

import { LoadingProvider } from "@/context/LoadingContext";
import { UserProvider } from "@/context/UserContext";
import GlobalLayoutClient from "@/components/GlobalLayoutClient";
import { QuizProvider } from '@/context/QuizContext';
import { CartProvider } from '@/context/CartContext';
// import { BoughtTestsProvider } from '@/context/BoughtTestsContext';

export const metadata = {
  title: 'Dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/vite.svg" />

         <link rel="stylesheet" href="https://analyst.braintest.ir/media/css/all.css" />
        <link rel="stylesheet" href="https://analyst.braintest.ir/media/css/bootstrap.rtl.min.css" />
        <link rel="stylesheet" href="https://analyst.braintest.ir/media/css/animate.min.css" />
        <link rel="stylesheet" href="https://analyst.braintest.ir/media/records/IVA2/css/vazir.css" />
        <link rel="stylesheet" href="https://analyst.braintest.ir/media/records/IVA2/css/styles.css" />

        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.css"
          rel="stylesheet"
        />
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          rel="stylesheet"
        />
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazir&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
          
        <UserProvider>
          <LoadingProvider>
            <QuizProvider>
             {/* <BoughtTestsProvider> */}
        <CartProvider>
            <GlobalLayoutClient>{children}</GlobalLayoutClient>
        </CartProvider>
             {/* </BoughtTestsProvider> */}
            </QuizProvider>
          </LoadingProvider>
        </UserProvider>

        <script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          defer
        />
        <script
          src="https://cdnjs.cloudflare.com/ajax/libs/wow/1.1.2/wow.min.js"
          defer
        />
      </body>
    </html>
  );
}
