"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  FilePlus2,
  History,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { AppLogo } from "@/components/ui/app-logo";

interface AppShellProps {
  user: {
    name: string;
    username: string;
    role: string;
    committeeName?: string | null;
  };
  appLogoDataUrl?: string | null;
  children: React.ReactNode;
}

const BASE_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/buat-surat", label: "Buat Surat", icon: FilePlus2 },
  { href: "/riwayat", label: "Riwayat", icon: History },
];

export function AppShell({ user, appLogoDataUrl, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = user.role === "ADMIN";
  const roleBadgeLabel = isAdmin ? "Sekum" : "Panitia";

  const navItems = isAdmin
    ? [
        ...BASE_NAV_ITEMS,
        { href: "/pengaturan", label: "Pejabat & Logo", icon: Settings },
        { href: "/users", label: "Kelola Akun", icon: Users },
      ]
    : BASE_NAV_ITEMS;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Gagal keluar dari sesi");
      toast({
        title: "Berhasil keluar",
        description: "Sesi Anda telah diakhiri dengan aman.",
        type: "success",
      });
      router.push("/login");
      router.refresh();
    } catch {
      toast({
        title: "Gagal keluar",
        description: "Terjadi kesalahan saat mengakhiri sesi.",
        type: "error",
      });
    } finally {
      setLoggingOut(false);
      setLogoutModalOpen(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#24201B]">
      {/* Classic Stationery Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#D9D1C3] bg-[#FCFBF8]">
        <div className="h-[3px] w-full bg-[#232F3E]" />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg border border-[#D9D1C3] p-2 text-[#4A433B] transition-colors hover:bg-[#F3EFE6] lg:hidden"
              aria-label="Toggle navigasi"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link
              href="/dashboard"
              className="flex shrink-0 items-center gap-2.5"
            >
              <AppLogo logoDataUrl={appLogoDataUrl} size="sm" />
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-display whitespace-nowrap text-base font-bold tracking-tight text-[#24201B]">
                    E-Surat HIMAKOM
                  </span>
                  <span className="hidden rounded border border-[#D9D1C3] bg-[#F5F1E8] px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#6B5630] uppercase xl:inline-block">
                    {isAdmin ? "SEKUM" : "PANITIA"}
                  </span>
                </div>
                <p className="hidden whitespace-nowrap text-[11px] text-[#6B6257] 2xl:block">
                  {isAdmin
                    ? "Dashboard Sekretaris Umum"
                    : user.committeeName || "Dashboard Sekretaris Panitia"}
                </p>
              </div>
            </Link>
          </div>

          {/* Center: Single-Line Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? "text-[#FCFBF8]"
                      : "text-[#574F46] hover:bg-[#F3EFE6] hover:text-[#24201B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-lg bg-[#232F3E]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Compact User Pill & Logout */}
          <div className="flex shrink-0 items-center gap-2">
            <div
              title={`${user.name} (@${user.username})`}
              className="hidden items-center gap-2 rounded-lg border border-[#DDD5C7] bg-[#F8F5EE] px-2.5 py-1.5 sm:flex"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#7A6030]" />
              <span className="max-w-[130px] truncate text-xs font-semibold text-[#24201B] xl:max-w-[160px]">
                {user.name}
              </span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                  isAdmin
                    ? "bg-[#232F3E] text-[#D8BE83]"
                    : "bg-[#EAE3D6] text-[#574F46]"
                }`}
              >
                {roleBadgeLabel}
              </span>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setLogoutModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-3 py-2 text-xs font-semibold text-[#4A433B] transition-colors hover:border-[#C99EA3] hover:bg-[#FAF0F1] hover:text-[#7D212B]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Keluar</span>
            </motion.button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="border-t border-[#E6DFD3] bg-[#FCFBF8] px-4 py-3 lg:hidden"
          >
            <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-[#E6DFD3] bg-[#F5F1E8] px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#7A6030]" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#24201B]">
                    {user.name}
                  </p>
                  <p className="truncate text-[11px] text-[#6B6257]">
                    @{user.username}
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  isAdmin
                    ? "bg-[#232F3E] text-[#D8BE83]"
                    : "bg-[#EAE3D6] text-[#574F46]"
                }`}
              >
                {roleBadgeLabel}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#232F3E] text-[#FCFBF8]"
                        : "text-[#4A433B] hover:bg-[#F3EFE6]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      <ConfirmModal
        open={logoutModalOpen}
        title="Keluar dari E-Surat HIMAKOM?"
        description="Anda akan keluar dari sesi pengurus dan perlu login kembali untuk mengakses dokumen surat."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="primary"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
