import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { NextAuthOptions } from 'next-auth';
import { userService } from '@/lib/user-service';
import { ADMIN_EMAIL, isAdmin } from '@/lib/auth-utils';

// Check if we're in build time (when secrets might not be available)
const isBuildTime = process.env.NODE_ENV === 'production' && !process.env.NEXTAUTH_SECRET;

// Check if we're on the server side
const isServerSide = typeof window === 'undefined';

// Validate required environment variables only at runtime and on server side
if (isServerSide && !isBuildTime) {
  const requiredEnvVars = {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  };

  const missingEnvVars = Object.entries(requiredEnvVars)
    .filter(([key, value]) => !value)
    .map(([key]) => key);

  if (missingEnvVars.length > 0) {
    console.error('Missing required environment variables:', missingEnvVars);
    throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'build-time-placeholder',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'build-time-placeholder',
    }),
    CredentialsProvider({
      name: 'Email and Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await userService.verifyPassword(
            credentials.email,
            credentials.password
          );

          if (!user) {
            return null;
          }

          // Check if user is active
          if (user.status !== 'active') {
            throw new Error('Account is not active');
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error('Authentication error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      // Add user ID and role to session
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = token.role as string;
      }
      return session;
    },
    async jwt({ token, account, profile, user }) {
      // Persist the OAuth access_token and role to the token right after signin
      if (account) {
        token.accessToken = account.access_token;
      }
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async signIn({ user, account, profile }) {
      // For Google OAuth, create or update user in Firestore
      if (account?.provider === 'google' && user.email) {
        try {
          let existingUser = await userService.getByEmail(user.email);
          
          if (!existingUser) {
            // Create new user with appropriate role
            const role = isAdmin(user.email) ? 'admin' : 'user';
            existingUser = await userService.create({
              email: user.email,
              name: user.name || 'User',
              role: role,
            });
          } else {
            // Update existing user role if they're the admin
            if (isAdmin(user.email) && existingUser.role !== 'admin') {
              await userService.update(existingUser.id, { role: 'admin' });
              existingUser.role = 'admin';
            }
            // Update last login
            await userService.updateLastLogin(existingUser.id);
          }

          // Add role to user object for JWT callback
          (user as any).role = existingUser.role;
        } catch (error) {
          console.error('Error handling Google sign in:', error);
          return false;
        }
      }
      return true;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
  debug: process.env.NODE_ENV === 'development',
};