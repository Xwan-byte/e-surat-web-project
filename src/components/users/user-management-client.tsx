"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  FadeIn,
  MotionCard,
  StaggerContainer,
} from "@/components/ui/motion-primitives";
import {
  UserPlus,
  Search,
  Shield,
  User as UserIcon,
  CheckCircle2,
  Ban,
  KeyRound,
  Pencil,
  Trash2,
  Loader2,
  X,
  Eye,
  EyeOff,
  Users,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";
import { ConfirmModal } from "@/components/ui/confirm-modal";

export interface ManagedUserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    letters: number;
  };
}

interface UserManagementClientProps {
  initialUsers: ManagedUserItem[];
  currentAdminId: string;
}

export function UserManagementClient({
  initialUsers,
  currentAdminId,
}: UserManagementClientProps) {
  const { toast } = useToast();

  const [users, setUsers] = useState<ManagedUserItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "USER">("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  // Create Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<"USER" | "ADMIN">("USER");
  const [createActive, setCreateActive] = useState(true);
  const [showCreatePw, setShowCreatePw] = useState(false);
  const [creating, setCreating] = useState(false);

  // Edit Modal
  const [editTarget, setEditTarget] = useState<ManagedUserItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<"USER" | "ADMIN">("USER");
  const [editActive, setEditActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<ManagedUserItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Toggle Status & Delete
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedUserItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "ADMIN").length;
    const activeUsers = users.filter(
      (u) => u.role === "USER" && u.isActive
    ).length;
    const pendingOrSuspended = users.filter((u) => !u.isActive).length;
    return { total, admins, activeUsers, pendingOrSuspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !u.isActive) return false;
      if (statusFilter === "INACTIVE" && u.isActive) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName,
          email: createEmail,
          password: createPassword,
          role: createRole,
          isActive: createActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal menambah akun",
          description: data.error || "Periksa kembali data akun.",
          type: "error",
        });
        return;
      }

      setUsers((prev) => [data.user, ...prev]);
      setCreateOpen(false);
      setCreateName("");
      setCreateEmail("");
      setCreatePassword("");
      setCreateRole("USER");
      setCreateActive(true);
      toast({
        title: "Akun berhasil ditambahkan",
        description: `${data.user.name} (${data.user.role}) telah didaftarkan.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat menambahkan akun.",
        type: "error",
      });
    } finally {
      setCreating(false);
    }
  }

  function openEditModal(u: ManagedUserItem) {
    setEditTarget(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditRole(u.role === "ADMIN" ? "ADMIN" : "USER");
    setEditActive(u.isActive);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/users/${editTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          email: editEmail,
          role: editRole,
          isActive: editActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal memperbarui akun",
          description: data.error || "Terjadi kesalahan.",
          type: "error",
        });
        return;
      }

      setUsers((prev) =>
        prev.map((item) => (item.id === data.user.id ? data.user : item))
      );
      setEditTarget(null);
      toast({
        title: "Akun diperbarui",
        description: `Perubahan untuk ${data.user.name} berhasil disimpan.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat menyimpan perubahan akun.",
        type: "error",
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleActive(u: ManagedUserItem) {
    setTogglingId(u.id);
    try {
      const nextActive = !u.isActive;
      const res = await fetch(`/api/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal mengubah status",
          description: data.error || "Terjadi kesalahan.",
          type: "error",
        });
        return;
      }
      setUsers((prev) =>
        prev.map((item) => (item.id === data.user.id ? data.user : item))
      );
      toast({
        title: nextActive ? "Akun diaktifkan" : "Akun dinonaktifkan",
        description: `${u.name} sekarang ${
          nextActive ? "dapat login ke sistem" : "tidak dapat login"
        }.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Gagal memperbarui status akun.",
        type: "error",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setResetting(true);
    try {
      const res = await fetch(`/api/users/${resetTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal mereset password",
          description: data.error || "Password minimal 8 karakter.",
          type: "error",
        });
        return;
      }
      setResetTarget(null);
      setNewPassword("");
      toast({
        title: "Password direset",
        description: `Password baru untuk ${resetTarget.name} telah disimpan.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat mereset password.",
        type: "error",
      });
    } finally {
      setResetting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Gagal menghapus akun",
          description: data.error || "Terjadi kesalahan.",
          type: "error",
        });
        return;
      }
      setUsers((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast({
        title: "Akun dihapus",
        description: `Akun ${deleteTarget.email} telah dihapus. Arsip surat tetap aman.`,
        type: "success",
      });
    } catch {
      toast({
        title: "Kesalahan jaringan",
        description: "Tidak dapat menghapus akun.",
        type: "error",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-2 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white";

  return (
    <FadeIn className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD5C7] pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#24201B]">
            Manajemen Akun & Hak Akses
          </h1>
          <p className="mt-1 text-sm text-[#6B6257]">
            Kontrol penuh Admin untuk mendaftarkan pengurus baru, menyetujui
            pendaftaran, mengubah peran, mereset password, atau menonaktifkan
            akun user biasa.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#232F3E] px-4 py-2.5 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#19222E]"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Akun Baru
        </motion.button>
      </div>

      {/* Stats */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
              Total Akun
            </span>
            <Users className="h-4 w-4 text-[#232F3E]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#24201B]">
            {stats.total}
          </p>
        </MotionCard>

        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
              Admin (Hak Tinggi)
            </span>
            <Shield className="h-4 w-4 text-[#7A6030]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#24201B]">
            {stats.admins}
          </p>
        </MotionCard>

        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
              User Aktif
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#2E6240]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#24201B]">
            {stats.activeUsers}
          </p>
        </MotionCard>

        <MotionCard className="rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
              Menunggu / Nonaktif
            </span>
            <Clock className="h-4 w-4 text-[#7D212B]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#24201B]">
            {stats.pendingOrSuspended}
          </p>
        </MotionCard>
      </StaggerContainer>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8275]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama atau email akun..."
            className="w-full rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] py-2 pr-4 pl-10 text-sm text-[#24201B] outline-none transition-colors focus:border-[#232F3E] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "ALL" | "ADMIN" | "USER")
            }
            className="rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-2 text-sm text-[#24201B] outline-none focus:border-[#232F3E]"
          >
            <option value="ALL">Semua Peran</option>
            <option value="ADMIN">Admin (Hak Tinggi)</option>
            <option value="USER">User Biasa</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
            }
            className="rounded-lg border border-[#D9D1C3] bg-[#F8F5EE] px-3 py-2 text-sm text-[#24201B] outline-none focus:border-[#232F3E]"
          >
            <option value="ALL">Semua Status</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Menunggu / Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDD5C7] bg-[#F5F1E8] text-xs font-semibold uppercase tracking-wider text-[#574F46]">
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-5 py-3.5">Peran</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Arsip Surat</th>
                <th className="px-5 py-3.5 text-right">Kontrol Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3D6]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#6B6257]"
                  >
                    Tidak ada akun yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  const isAdminRole = u.role === "ADMIN";
                  const isToggling = togglingId === u.id;

                  return (
                    <tr
                      key={u.id}
                      className="transition-colors hover:bg-[#FAF7F0]"
                    >
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#24201B]">
                            {u.name}
                          </span>
                          {isSelf && (
                            <span className="rounded border border-[#D9D1C3] bg-[#F5F1E8] px-1.5 py-0.5 text-[10px] font-semibold text-[#7A6030]">
                              Akun Anda
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B6257]">
                          {u.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            isAdminRole
                              ? "border-[#9A7B3E]/40 bg-[#232F3E] text-[#D8BE83]"
                              : "border-[#D9D1C3] bg-[#F5F1E8] text-[#4A433B]"
                          }`}
                        >
                          {isAdminRole ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <UserIcon className="h-3 w-3" />
                          )}
                          {isAdminRole ? "Admin" : "User Biasa"}
                        </span>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            u.isActive
                              ? "border-[#B9D1C0] bg-[#EDF4EE] text-[#264A32]"
                              : "border-[#DFC0C4] bg-[#FCF4F5] text-[#7D212B]"
                          }`}
                        >
                          {u.isActive ? "Aktif" : "Nonaktif / Pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4 align-top text-xs text-[#574F46]">
                        {u._count.letters} surat
                      </td>

                      <td className="px-5 py-4 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isSelf || isToggling}
                            onClick={() => handleToggleActive(u)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                              u.isActive
                                ? "border-[#DFC0C4] bg-[#FAF0F1] text-[#7D212B] hover:bg-[#F4E1E4]"
                                : "border-[#B9D1C0] bg-[#EDF4EE] text-[#264A32] hover:bg-[#DFECE1]"
                            }`}
                            title={
                              isSelf
                                ? "Tidak dapat menonaktifkan akun sendiri"
                                : u.isActive
                                ? "Nonaktifkan Akun"
                                : "Aktifkan Akun"
                            }
                          >
                            {isToggling ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : u.isActive ? (
                              <Ban className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-2.5 py-1.5 text-xs font-medium text-[#4A433B] transition-colors hover:bg-[#F3EFE6]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setNewPassword("");
                              setShowResetPw(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-2.5 py-1.5 text-xs font-medium text-[#4A433B] transition-colors hover:bg-[#F3EFE6]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Reset PW
                          </button>

                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(u)}
                            className="inline-flex items-center rounded-lg p-1.5 text-[#8C8275] transition-colors hover:bg-[#FAF0F1] hover:text-[#7D212B] disabled:cursor-not-allowed disabled:opacity-35"
                            title={
                              isSelf
                                ? "Tidak dapat menghapus akun sendiri"
                                : "Hapus Akun"
                            }
                            aria-label="Hapus Akun"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Akun */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-md">
            <div className="mb-4 flex items-center justify-between border-b border-[#EAE3D6] pb-3">
              <h3 className="font-display text-base font-bold text-[#24201B]">
                Tambah Akun Baru
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded p-1 text-[#8C8275] hover:bg-[#EFE9DC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={createEmail}
                  onChange={(e) => setCreateEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Password (Min. 8 Karakter)
                </label>
                <div className="relative">
                  <input
                    type={showCreatePw ? "text" : "password"}
                    required
                    minLength={8}
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePw((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8C8275] hover:text-[#24201B]"
                  >
                    {showCreatePw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Peran (Role)
                  </label>
                  <select
                    value={createRole}
                    onChange={(e) =>
                      setCreateRole(e.target.value as "USER" | "ADMIN")
                    }
                    className={inputClass}
                  >
                    <option value="USER">User Biasa</option>
                    <option value="ADMIN">Admin (Hak Tinggi)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Status Awal
                  </label>
                  <select
                    value={createActive ? "ACTIVE" : "INACTIVE"}
                    onChange={(e) =>
                      setCreateActive(e.target.value === "ACTIVE")
                    }
                    className={inputClass}
                  >
                    <option value="ACTIVE">Langsung Aktif</option>
                    <option value="INACTIVE">Nonaktif / Pending</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#EAE3D6] pt-4">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-4 py-2 text-xs font-semibold text-[#4A433B] hover:bg-[#F3EFE6]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] hover:bg-[#19222E] disabled:opacity-60"
                >
                  {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Akun */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-md">
            <div className="mb-4 flex items-center justify-between border-b border-[#EAE3D6] pb-3">
              <h3 className="font-display text-base font-bold text-[#24201B]">
                Edit Akun & Peran
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded p-1 text-[#8C8275] hover:bg-[#EFE9DC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Peran (Role)
                  </label>
                  <select
                    disabled={editTarget.id === currentAdminId}
                    value={editRole}
                    onChange={(e) =>
                      setEditRole(e.target.value as "USER" | "ADMIN")
                    }
                    className={`${inputClass} disabled:opacity-60`}
                  >
                    <option value="USER">User Biasa</option>
                    <option value="ADMIN">Admin (Hak Tinggi)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#574F46]">
                    Status Akun
                  </label>
                  <select
                    disabled={editTarget.id === currentAdminId}
                    value={editActive ? "ACTIVE" : "INACTIVE"}
                    onChange={(e) =>
                      setEditActive(e.target.value === "ACTIVE")
                    }
                    className={`${inputClass} disabled:opacity-60`}
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#EAE3D6] pt-4">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-4 py-2 text-xs font-semibold text-[#4A433B] hover:bg-[#F3EFE6]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] hover:bg-[#19222E] disabled:opacity-60"
                >
                  {savingEdit && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reset Password */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#D9D1C3] bg-[#FCFBF8] p-6 shadow-md">
            <div className="mb-4 flex items-center justify-between border-b border-[#EAE3D6] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#24201B]">
                  Reset Password Akun
                </h3>
                <p className="text-xs text-[#6B6257]">
                  {resetTarget.name} ({resetTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded p-1 text-[#8C8275] hover:bg-[#EFE9DC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#574F46]">
                  Password Baru (Min. 8 Karakter)
                </label>
                <div className="relative">
                  <input
                    type={showResetPw ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPw((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8C8275] hover:text-[#24201B]"
                  >
                    {showResetPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#EAE3D6] pt-4">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-[#D9D1C3] bg-[#FCFBF8] px-4 py-2 text-xs font-semibold text-[#4A433B] hover:bg-[#F3EFE6]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#232F3E] px-4 py-2 text-xs font-semibold text-[#FCFBF8] hover:bg-[#19222E] disabled:opacity-60"
                >
                  {resetting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Simpan Password Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Akun Pengguna?"
        description={`Akun "${deleteTarget?.name}" (${deleteTarget?.email}) akan dihapus permanen. Surat yang pernah dibuat oleh akun ini tetap aman tersimpan di arsip.`}
        confirmLabel="Ya, Hapus Akun"
        cancelLabel="Batal"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </FadeIn>
  );
}
