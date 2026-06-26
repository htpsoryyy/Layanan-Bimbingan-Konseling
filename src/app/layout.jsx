import AuthProvider from './providers';
import ClientAuthCheck from './ClientAuthCheck';

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <ClientAuthCheck />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}