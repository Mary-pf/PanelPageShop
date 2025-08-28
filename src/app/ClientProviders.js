"use client";

import { LoadingProvider } from "@/context/LoadingContext";
import { UserProvider } from "@/context/UserContext";
import { QuizProvider } from "@/context/QuizContext";
import { CartProvider } from "@/context/CartContext";
import { TokenProvider } from "@/context/TokenContext";
import { AuthProvider } from "@/context/AuthContext";
import { GlobalUIProvider } from "@/context/GlobalUIContext";
import GlobalLayoutClient from "@/components/GlobalLayoutClient";
import NetworkStatusAlert from "@/components/NetworkStatusAlert";

export default function ClientProviders({ children }) {
  return (
    <LoadingProvider>
      <GlobalUIProvider>
        <AuthProvider>
          <UserProvider>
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
          </UserProvider>
        </AuthProvider>
      </GlobalUIProvider>
    </LoadingProvider>
  );
}
