import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import connection from "../../../lib/database"; 
export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password harus diisi");
        }

        try {
          // Query user dari database
          const [rows] = await connection.execute(
            'SELECT * FROM users WHERE email = ? LIMIT 1',
            [credentials.email]
          );

          if (rows.length === 0) {
            throw new Error("Email atau password salah");
          }

          const user = rows[0];

          // Verifikasi password (plaintext untuk sekarang)
          if (credentials.password !== user.password) {
            throw new Error("Email atau password salah");
          }

          // Return user object
          return {
            id: user.id.toString(),
            email: user.email,
            name: user.username,
            role: user.role,
            nipd: user.nipd || null,
            kelas: user.kelas || null,
          };

        } catch (error) {
          console.error('Login error:', error);
          throw new Error("Email atau password salah");
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nipd = user.nipd;
        token.kelas = user.kelas;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.nipd = token.nipd;
        session.user.kelas = token.kelas;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };