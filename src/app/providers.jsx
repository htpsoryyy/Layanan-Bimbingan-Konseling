'use client';
import { SessionProvider } from 'next-auth/react';
import ClientAuthCheck from './ClientAuthCheck';

export default function AuthProvider({ children }) {
  return (
    <SessionProvider>
      <ClientAuthCheck />
      {children}
    </SessionProvider>
  );
}
