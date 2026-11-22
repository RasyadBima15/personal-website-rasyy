import { auth, signOut } from '@/lib/auth';
import Link from 'next/link';
import { ENTITY_CONFIGS } from '@/config/entities';
import { LayoutDashboard, LogOut, ArrowLeft, Shield, User } from 'lucide-react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col md:flex-row text-brand-dark font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-r border-border bg-white flex flex-col shrink-0">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2 font-display font-extrabold text-base text-brand-dark">
            <span className="w-2.5 h-2.5 rounded-full bg-warm-orange" />
            <span>PORTFOLIO CMS</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-brand-muted hover:text-brand-dark transition flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Site
          </Link>
        </div>

        {/* User Banner */}
        {session?.user && (
          <div className="p-4 border-b border-border bg-[#F5F4EE]/50 text-xs text-brand-dark flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="font-bold truncate">{session.user.name || 'Admin'}</p>
              <p className="text-[11px] text-brand-muted truncate">{session.user.email}</p>
            </div>
            <form
              action={async () => {
                'use server';
                await signOut({ redirectTo: '/admin/login' });
              }}
            >
              <button
                type="submit"
                title="Sign Out"
                className="p-1.5 rounded-lg hover:bg-white text-brand-muted hover:text-red-600 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Entity Navigation Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-brand-dark hover:bg-[#FAF9F6] transition"
          >
            <LayoutDashboard className="w-4 h-4 text-warm-orange" />
            <span>Dashboard Overview</span>
          </Link>

          <Link
            href="/admin/profile"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-brand-dark hover:bg-[#FAF9F6] transition"
          >
            <User className="w-4 h-4 text-warm-orange" />
            <span>Hero Profile & Photo</span>
          </Link>

          <div className="pt-4 pb-1 px-3 text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-muted">
            Entities Management
          </div>

          {Object.entries(ENTITY_CONFIGS).map(([key, cfg]) => {
            return (
              <Link
                key={key}
                href={`/admin/${key}`}
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-brand-muted hover:text-brand-dark hover:bg-[#FAF9F6] transition"
              >
                <span>{cfg.plural}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Status */}
        <div className="p-4 border-t border-border text-[11px] font-mono text-brand-muted flex items-center justify-between">
          <span>Single-Admin Guard</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FAF9F6]">
        {children}
      </main>
    </div>
  );
}
