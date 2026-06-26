"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PengajuanFormPage({ params }) {
  const router = useRouter();
  const search = useSearchParams();
  const jadwal_id = search.get("jadwal_id");
  const guru_id = search.get("guru_id");
  const [tipe, setTipe] = useState("pribadi");
  const [deskripsi, setDeskripsi] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!jadwal_id || !guru_id) {
      router.push(`/konselor/${params.id}`);
    }
  }, [jadwal_id, guru_id, params.id, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const payload = JSON.parse(atob(token.split(".")[1]));
      const siswa_id = payload.id;
      const nama_siswa = payload.username ?? payload.nama ?? null;
      const kelas = payload.kelas ?? null;

      const res = await fetch("/api/pengajuan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siswa_id,
          guru_id,
          jadwal_id,
          tipe,
          deskripsi,
          nama_siswa,
          kelas,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push("/siswa/jadwal");
      } else {
        alert(data.error || "Gagal submit pengajuan");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat submit.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Form Pengajuan Konseling</h1>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
        <div>
          <label className="block text-sm font-medium">Tipe Konseling</label>
          <select value={tipe} onChange={(e) => setTipe(e.target.value)} className="mt-1 block w-full p-2 border rounded">
            <option value="pribadi">Pribadi</option>
            <option value="kelompok">Kelompok</option>
            <option value="sosial">Sosial</option>
            <option value="pendidikan">Pendidikan</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Deskripsi / Keluhan</label>
          <textarea value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} className="mt-1 block w-full p-2 border rounded" rows={4} />
        </div>

        <div className="flex items-center gap-2">
          <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
            {loading ? "Mengirim..." : "Kirim Pengajuan"}
          </button>
          <button type="button" onClick={() => router.back()} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
        </div>
      </form>
    </main>
  );
}
