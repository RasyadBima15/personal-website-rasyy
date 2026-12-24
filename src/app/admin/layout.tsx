import { auth, signOut } from '@/lib/auth';
import { ENTITY_CONFIGS } from '@/config/entities';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { LogOut } from 'lucide-react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col md:flex-row text-brand-dark font-sans">
      <AdminSidebar
        entities={Object.entries(ENTITY_CONFIGS).map(([key, cfg]) => ({ key, label: cfg.plural }))}
        userBanner={
          session?.user && (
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
          )
        }
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-6 sm:p-10 bg-[#FAF9F6]">
        {children}
      </main>
    </div>
  );
}
