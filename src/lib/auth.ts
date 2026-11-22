import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import { authConfig } from './auth.config';
import { z } from 'zod';

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, profile }) {
      const allowedId = process.env.ADMIN_GITHUB_ID;
      const allowedEmail = process.env.ADMIN_EMAIL;

      // Allow admin if GitHub Username, GitHub Numeric ID, or Email matches allowlist
      const githubUsername = (profile as any)?.login;
      const githubId = profile?.id ? String(profile.id) : null;
      const userEmail = user?.email?.toLowerCase();

      if (
        (allowedId && (githubUsername?.toLowerCase() === allowedId.toLowerCase() || githubId === allowedId)) ||
        (allowedEmail && userEmail === allowedEmail.toLowerCase())
      ) {
        return true;
      }

      console.warn(`[Auth.js] Denied unauthorized login attempt from: ${userEmail || githubUsername || githubId}`);
      return false; // Denies access (HTTP 403)
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});

/**
 * Defensive in-action authorization wrapper for Next.js Server Actions.
 * Guarantees that actions cannot be invoked directly by unauthorized clients
 * even if edge middleware path matching is bypassed.
 */
export async function authenticatedAction<TInput, TOutput>(
  schema: z.ZodSchema<TInput>,
  input: TInput,
  handler: (validatedData: TInput) => Promise<TOutput>
): Promise<TOutput> {
  // Allow preview token bypass strictly in development/preview environments if configured
  const bypassSecret = process.env.ADMIN_DEV_BYPASS_SECRET;
  const isPreviewBypass =
    process.env.NODE_ENV !== 'production' &&
    bypassSecret &&
    (input as any)?._devBypassToken === bypassSecret;

  if (!isPreviewBypass) {
    const session = await auth();
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminId = process.env.ADMIN_GITHUB_ID;

    const isAuthorized =
      (adminEmail && session?.user?.email?.toLowerCase() === adminEmail.toLowerCase()) ||
      (adminId && session?.user?.id === adminId);

    if (!isAuthorized) {
      throw new Error('Unauthorized: You do not possess administrative permissions to perform this action.');
    }
  }

  const validated = schema.parse(input);
  return handler(validated);
}
