'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft, Award, BarChart3, Briefcase, FolderKanban, Globe, GraduationCap, LayoutDashboard,
  Menu, Settings, Sparkles, Trophy, User, Users, Wrench, X, type LucideIcon,
} from 'lucide-react';

const PAGES = [
  { href: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Hero Profile & Photo', icon: User },
  { href: '/admin/expertise', label: 'Expertise', icon: Sparkles },
  { href: '/admin/statistics', label: 'Statistics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const ENTITY_ICONS: Record<string, LucideIcon> = {
  projects: FolderKanban,
  experiences: Briefcase,
  skills: Wrench,
  certifications: Award,
  education: GraduationCap,
  awards: Trophy,
  languages: Globe,
  organizations: Users,
};

export function AdminSidebar({
  entities,
  userBanner,
}: {
  entities: { key: string; label: string }[];
  userBanner: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (pathname === '/admin/login') return null;

  const link = (href: string, label: string, Icon: LucideIcon) => {
    const isActive = href === '/admin' ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setIsOpen(false)}
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
          isActive
            ? 'bg-warm-apricot/70 text-brand-dark font-bold'
            : 'text-brand-muted font-medium hover:text-brand-dark hover:bg-[#FAF9F6]'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0 text-warm-orange" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-full md:w-64 md:h-screen md:sticky md:top-0 border-b md:border-b-0 md:border-r border-border bg-white flex flex-col shrink-0">
      <div className="p-5 border-b border-border flex items-center justify-between gap-2">
        <Link href="/admin" className="flex items-center gap-2 font-display font-extrabold text-base text-brand-dark">
          <span className="w-2.5 h-2.5 rounded-full bg-warm-orange" />
          <span>PORTFOLIO CMS</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs font-semibold text-brand-muted hover:text-brand-dark transition flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Site
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-full border border-border text-brand-dark"
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className={`${isOpen ? 'flex' : 'hidden'} md:flex flex-col flex-1 min-h-0`}>
        {userBanner}

        <nav className="flex-1 min-h-0 p-4 space-y-1 overflow-y-auto">
          {PAGES.map((page) => link(page.href, page.label, page.icon))}

          <div className="pt-4 pb-1 px-3 text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-muted">
            Entities Management
          </div>

          {entities.map((e) => link(`/admin/${e.key}`, e.label, ENTITY_ICONS[e.key] ?? FolderKanban))}
        </nav>
      </div>
    </aside>
  );
}
