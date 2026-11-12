"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { getDirectImageUrl } from "@/lib/utils";
import { uploadToGDrive, deleteFromGDrive, SUPPORTED_IMAGE_ACCEPT, ensureWebImage } from "@/lib/upload";
import { Plus, Edit, Trash2, Loader2, X, Upload, Layers, ArrowUp, ArrowDown } from "lucide-react";

export default function AdminStaffPage() {
  const [staffs, setStaffs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);

  // Roles states
  const [roles, setRoles] = useState<any[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  
  const [savingRoles, setSavingRoles] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  
  const supabase = createClient();

  const fetchStaffs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("staffs")
      .select("*")
      .order("name", { ascending: true });
    
    if (data) setStaffs(data);
    setLoading(false);
  };

  const fetchRoles = async () => {
    setLoadingRoles(true);
    const { data } = await supabase
      .from("staff_roles")
      .select("*")
      .order("priority", { ascending: true });
    if (data) setRoles(data);
    setLoadingRoles(false);
  };

  const handleAddRole = async () => {
    if (!newRoleName.trim()) return;
    const maxPriority = roles.length > 0 ? Math.max(...roles.map(r => r.priority || 0)) : 0;
    const { error } = await supabase.from("staff_roles").insert([{
      name: newRoleName.trim(),
      priority: maxPriority + 1
    }]);
    if (!error) {
      setNewRoleName("");
      fetchRoles();
    } else {
      alert("Gagal menambahkan peran: " + error.message);
    }
  };

  const handleUpdateRoleName = (id: string, newName: string) => {
    setRoles(roles.map(r => r.id === id ? { ...r, name: newName } : r));
  };

  const handleUpdateRolePriority = (id: string, newPriority: number) => {
    setRoles(roles.map(r => r.id === id ? { ...r, priority: newPriority } : r));
  };

  const handleSaveAllRoles = async () => {
    setSavingRoles(true);
    try {
      const promises = roles.map((role) => 
        supabase
          .from("staff_roles")
          .update({ 
            priority: role.priority || 0,
            name: role.name
          })
          .eq("id", role.id)
      );
      const results = await Promise.all(promises);
      const failed = results.find(r => r.error);
      if (failed && failed.error) {
        throw new Error(failed.error.message);
      }
      setRoleModalOpen(false);
      fetchStaffs();
    } catch (err: any) {
      alert("Gagal menyimpan perubahan struktur: " + err.message);
    } finally {
      setSavingRoles(false);
    }
  };

  const handleDeleteRole = async (id: string, roleName: string) => {
    if (!confirm(`Yakin ingin menghapus peran "${roleName}"?\n(Staf dengan posisi ini akan kehilangan posisi jabatannya)`)) return;
    const { error } = await supabase.from("staff_roles").delete().eq("id", id);
    if (!error) {
      fetchRoles();
    } else {
      alert("Gagal menghapus peran: " + error.message);
    }
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string>("");
  const [originalPhoto, setOriginalPhoto] = useState<string>("");

  useEffect(() => {
    fetchStaffs();
    fetchRoles();
  }, []);

  const openAddModal = () => {
    setEditingStaff(null);
    setName("");
    setPosition("");
    setPhotoUrl("");
    setSelectedFile(null);
    setLocalPreview("");
    setOriginalPhoto("");
    setModalOpen(true);
  };

  const openEditModal = (staff: any) => {
    setEditingStaff(staff);
    setName(staff.name);
    setPosition(staff.position);
    setPhotoUrl(staff.photo || "");
    setSelectedFile(null);
    setLocalPreview("");
    setOriginalPhoto(staff.photo || "");
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    const file = await ensureWebImage(rawFile);
    setSelectedFile(file);

    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setPhotoUrl(file.name);
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview("");
    }
    setPhotoUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !position) {
      alert("Nama dan Jabatan wajib diisi!");
      return;
    }

    setUploading(true); // Ganti status ke uploading/loading untuk indikasi proses simpan

    let finalPhoto = photoUrl;

    // 1. Upload new photo if selected
    if (selectedFile) {
      try {
        const { url } = await uploadToGDrive(selectedFile, "staff");
        finalPhoto = url;

        // Hapus foto lama jika merupakan URL Google Drive
        if (originalPhoto && originalPhoto.includes("drive.google.com")) {
          await deleteFromGDrive(originalPhoto);
        }
      } catch (error: any) {
        alert("Gagal mengunggah foto ke Google Drive: " + error.message);
        setUploading(false);
        return;
      }
    } else if (photoUrl === "" && originalPhoto) {
      // Jika user menghapus foto yang sebelumnya ada
      if (originalPhoto.includes("drive.google.com")) {
        await deleteFromGDrive(originalPhoto);
      }
      finalPhoto = "";
    }

    const payload = {
      name,
      position,
      photo: finalPhoto || null,
    };

    if (editingStaff) {
      // Update
      const { error } = await supabase
        .from("staffs")
        .update(payload)
        .eq("id", editingStaff.id);

      setUploading(false);

      if (error) {
        alert("Gagal memperbarui data: " + error.message);
      } else {
        if (localPreview) {
          URL.revokeObjectURL(localPreview);
        }
        setModalOpen(false);
        fetchStaffs();
      }
    } else {
      // Create
      const { error } = await supabase
        .from("staffs")
        .insert([payload]);

      setUploading(false);

      if (error) {
        alert("Gagal menambahkan data: " + error.message);
      } else {
        if (localPreview) {
          URL.revokeObjectURL(localPreview);
        }
        setModalOpen(false);
        fetchStaffs();
      }
    }
  };

  const handleDelete = async (id: string, photoUrl: string) => {
    if (!confirm("Yakin ingin menghapus pengurus ini?")) return;

    // Delete from Google Drive if it is a Drive URL
    if (photoUrl && photoUrl.includes("drive.google.com")) {
      await deleteFromGDrive(photoUrl);
    }

    const { error } = await supabase.from("staffs").delete().eq("id", id);
    if (!error) {
      fetchStaffs();
    } else {
      alert("Gagal menghapus data: " + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengurus</h1>
          <p className="mt-1 text-sm text-gray-500">Kelola struktur kepengurusan dan Dewan Asatidz pondok pesantren.</p>
        </div>
        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2.5">
          <button
            onClick={() => setRoleModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-colors cursor-pointer bg-white text-sm"
          >
            <Layers className="w-4 h-4 text-gray-500" />
            <span>Kelola Peran & Urutan</span>
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-[#0a3822] text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-[#0a3822]/90 transition-colors cursor-pointer text-sm shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Pengurus</span>
          </button>
        </div>
      </div>

      {/* Table List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Foto</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Nama Lengkap</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Jabatan / Posisi</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Memuat data pengurus...
                  </td>
                </tr>
              ) : staffs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    Belum ada data pengurus. Klik "Tambah Pengurus" untuk menambahkan.
                  </td>
                </tr>
              ) : (
                staffs.map((staff) => (
                  <tr key={staff.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      {staff.photo ? (
                        <img
                          src={getDirectImageUrl(staff.photo)}
                          alt={staff.name}
                          className="h-10 w-10 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm border border-primary/20">
                          {staff.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{staff.name}</td>
                    <td className="px-6 py-4 text-gray-600">{staff.position}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(staff)}
                        className="inline-flex p-2 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(staff.id, staff.photo)}
                        className="inline-flex p-2 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-gray-150 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                {editingStaff ? "Edit Data Pengurus" : "Tambah Pengurus Baru"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-200 hover:text-gray-700 cursor-pointer transition-colors"
                title="Tutup Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[75vh]">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: KH. Ahmad Fauzi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3822]/20 focus:border-[#0a3822]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Jabatan / Posisi <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3822]/20 focus:border-[#0a3822] bg-white text-gray-900"
                >
                  <option value="">-- Pilih Posisi / Jabatan --</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-gray-500">
                  Posisi tidak ada? Klik tombol "Kelola Peran & Urutan" di halaman utama untuk menambahkannya.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Foto Pengurus (Opsional)
                </label>
                <div className="space-y-3">
                  {/* File Upload Selector */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Masukkan URL Foto atau unggah file"
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3822]/20 focus:border-[#0a3822]"
                    />
                    <label className="inline-flex items-center justify-center px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 cursor-pointer transition-colors text-gray-700 gap-1.5 shrink-0 bg-gray-50/50">
                      <Upload className="w-4 h-4 text-[#0a3822]" />
                      <span>{uploading ? "Mengunggah..." : "Unggah"}</span>
                      <input
                        type="file"
                        accept={SUPPORTED_IMAGE_ACCEPT}
                        onChange={handlePhotoUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {(localPreview || photoUrl) && (
                    <div className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                      <img
                        src={localPreview || getDirectImageUrl(photoUrl)}
                        alt="Preview"
                        className="h-12 w-12 rounded-full object-cover border border-gray-200 shrink-0"
                      />
                      <span className="text-xs text-gray-500 truncate flex-1">{photoUrl}</span>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="text-red-500 hover:text-red-600 text-xs font-semibold px-2 py-1 shrink-0 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer text-center"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0a3822] text-white rounded-xl text-sm font-bold hover:bg-[#072718] cursor-pointer transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
                >
                  {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingStaff ? "Simpan Perubahan" : "Tambah Pengurus"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Management Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-gray-150 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Kelola Struktur Peran & Urutan</h3>
              <button
                onClick={() => setRoleModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                title="Tutup Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Body */}
            <div className="p-4 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto flex-1">
              {/* Add New Role */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Tambah peran baru... (contoh: Humas)"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3822]/20 focus:border-[#0a3822] outline-none"
                />
                <button
                  onClick={handleAddRole}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#0a3822] text-white rounded-xl text-sm font-bold hover:bg-[#072718] cursor-pointer transition-colors shrink-0 shadow-sm"
                >
                  Tambah
                </button>
              </div>
              
              {/* Roles List */}
              <div className="space-y-2">
                {loadingRoles ? (
                  <div className="text-center py-4"><Loader2 className="w-5 h-5 animate-spin mx-auto text-[#0a3822]" /></div>
                ) : roles.length === 0 ? (
                  <p className="text-sm text-gray-400 italic text-center py-4">Belum ada peran. Buat terlebih dahulu.</p>
                ) : (
                  roles.map((role, idx) => {
                    return (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 bg-[#fbfbfb] dark:bg-gray-800 rounded-xl border border-gray-200 hover:border-gray-300 gap-3"
                      >
                        {/* Priority / Level Number Input */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs text-gray-500 font-medium">No.</span>
                          <input
                            type="number"
                            value={role.priority || 0}
                            onChange={(e) => handleUpdateRolePriority(role.id, parseInt(e.target.value) || 0)}
                            className="w-14 px-2 py-1 text-center border border-gray-200 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0a3822]/20 focus:border-[#0a3822] bg-white text-gray-900"
                            min="1"
                            title="Nomer tingkat urutan (Nomer yang sama akan sejajar)"
                          />
                        </div>

                        {/* Name Input */}
                        <input
                          type="text"
                          value={role.name}
                          onChange={(e) => handleUpdateRoleName(role.id, e.target.value)}
                          className="flex-1 px-3 py-1 border border-gray-200 hover:border-gray-300 focus:border-[#0a3822] focus:ring-2 focus:ring-[#0a3822]/20 focus:bg-white bg-transparent rounded-lg text-sm font-medium text-gray-900 dark:text-white outline-none transition-all"
                          placeholder="Nama Jabatan (contoh: Sekretaris)"
                        />

                        {/* Actions: Delete */}
                        <button
                          type="button"
                          onClick={() => handleDeleteRole(role.id, role.name)}
                          className="p-1.5 bg-white hover:bg-red-50 text-red-500 border border-gray-200 rounded-lg cursor-pointer shrink-0 transition-colors"
                          title="Hapus Peran"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Footer */}
            <div className="px-5 sm:px-6 py-4 bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer text-center"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingRoles}
                onClick={handleSaveAllRoles}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#0a3822] text-white rounded-xl text-sm font-bold hover:bg-[#072718] cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm"
              >
                {savingRoles ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
