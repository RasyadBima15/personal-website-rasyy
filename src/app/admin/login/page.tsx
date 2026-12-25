import { signIn } from '@/lib/auth';
import { Lock, Github, ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6 text-brand-dark font-sans">
      <div className="max-w-md w-full bg-white border border-border rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-warm-apricot/80 border border-warm-amber/30 rounded-2xl flex items-center justify-center mx-auto text-amber-900 shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-display font-extrabold text-brand-dark tracking-tight uppercase">
            Admin Portal
          </h1>
          <p className="text-xs text-brand-muted leading-relaxed">
            Authentication restricted exclusively to the authorized site owner allowlist.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-mono flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
            <span>Access Denied: Your account is not on the admin allowlist.</span>
          </div>
        )}

        {/* Sign In Form */}
        <form
          action={async () => {
            'use server';
            await signIn('github', { redirectTo: callbackUrl || '/admin' });
          }}
          className="space-y-4"
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-white font-semibold text-xs transition shadow-sm"
          >
            <Github className="w-4 h-4" /> Sign In with GitHub OAuth
          </button>
        </form>

        {/* Back Link */}
        <div className="text-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-dark transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
