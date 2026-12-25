import type { NextAuthOptions } from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import prisma from '@/utils/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      // Accounts restored from the old database have no linked login yet. GitHub
      // only lets a verified address be the primary one, so matching on it is safe.
      allowDangerousEmailAccountLinking: true,
      userinfo: {
        url: 'https://api.github.com/user',
        async request({ tokens }) {
          const headers = {
            Authorization: `Bearer ${tokens.access_token}`,
            'User-Agent': 'hyperdocs',
          };
          const [profile, emails] = await Promise.all(
            ['user', 'user/emails'].map(async (path) => {
              const res = await fetch(`https://api.github.com/${path}`, {
                headers,
              });
              if (!res.ok) throw new Error(`GitHub /${path}: ${res.status}`);
              return res.json();
            }),
          );
          const primary = emails.find(
            (e: { primary: boolean; verified: boolean }) =>
              e.primary && e.verified,
          );
          return { ...profile, email: primary?.email ?? null };
        },
      },
      profile(profile) {
        return {
          id: profile.id.toString(),
          name: profile.name || profile.login,
          gh_username: profile.login,
          email: profile.email,
          image: profile.avatar_url,
        };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/login', verifyRequest: '/login', error: '/login' },
  adapter: PrismaAdapter(prisma),
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: { ...session.user, id: user.id },
    }),
  },
};
