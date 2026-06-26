"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PengajuanPage() {
  const router = useRouter();
  const params = useSearchParams();

  const konselorId = params.get("konselor");
  const jadwalId = params.get("jadwal");
  const hari = params.get("hari");
  const jam = params.get("jam");

  const [user, setUser] = useState(null);
  const [tipe, setTipe] = useState("");
  const [keluhan, setKeluhan] = useState("");
  const [loading, setLoading] = useState(false);

  const TIPE_LIST = [
    { label: "Sosial", value: "sosial" },
    { label: "Kelompok", value: "kelompok" },
    { label: "Pribadi", value: "pribadi" },
    { label: "Pendidikan", value: "pendidikan" }
  ];

  useEffect(() => {
    console.log('🔍 [PENGAJUAN] URL Params:', {
      konselorId,
      jadwalId,
      hari,
      jam,
      fullURL: typeof window !== 'undefined' ? window.location.href : ''
    });
  }, [konselorId, jadwalId, hari, jam]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      alert("Session tidak ditemukan. Silakan login kembali.");
      router.push("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      console.log('🔍 User dari token:', payload);
      
      setUser({
        id: payload.id,
        username: payload.username,
        nipd: payload.nipd,
        kelas: payload.kelas,
        role: payload.role
      });
    } catch (e) {
      console.error("Error parsing token:", e);
      alert("Token tidak valid. Silakan login kembali.");
      router.push("/login");
    }
  }, [router]);

  async function handleSubmit() {
    if (!tipe || !keluhan) {
      alert("Semua field wajib diisi!");
      return;
    }

    if (!user || !user.id) {
      alert("Data user tidak ditemukan. Silakan login kembali.");
      router.push("/login");
      return;
    }

    if (!konselorId || !jadwalId) {
      alert("Data konselor atau jadwal tidak lengkap.\n\nSilakan kembali dan pilih jadwal lagi.");
      console.error('Missing params:', { konselorId, jadwalId });
      return;
    }

    setLoading(true);

    try {
      const apiUrl = `/api/konselor/${konselorId}/jadwal/${jadwalId}/pesan`;
      
      const requestData = {
        siswa_id: user.id,
        tipe,
        deskripsi: keluhan
      };
      
      console.log('Sending pengajuan to:', apiUrl);
      console.log('Data:', requestData);

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      const data = await res.json();
      console.log('Response:', data);

      if (!res.ok) {
        throw new Error(data.message || "Gagal mengirim pengajuan.");
      }

      if (data.success) {
        alert(`Pengajuan berhasil dikirim!\n\nJadwal: ${hari} ${jam}`);
        router.push("/siswa/dashboard");
      } else {
        throw new Error(data.message || "Pengajuan gagal dikirim!");
      }
    } catch (error) {
      console.error("Error:", error);
      alert(`Gagal mengirim pengajuan.\n\nDetail: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (!konselorId || !jadwalId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 max-w-md text-center border border-blue-100">
          <div className="text-yellow-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Data Tidak Lengkap</h2>
          <p className="text-gray-600 mb-4">
            Data konselor atau jadwal tidak ditemukan.
            <br />
            Silakan pilih jadwal dari halaman sebelumnya.
          </p>
          <button
            onClick={goBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 relative overflow-hidden">

      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />


      <div className="relative z-10 mb-10 px-6 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100">
            <div className="flex items-center gap-4">
              <button
                onClick={goBack}
                className="bg-white border-2 border-gray-300 text-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-50 hover:border-blue-400 transition shadow-sm"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Pengajuan Konseling</h1>
                <p className="text-gray-600 text-sm mt-1">Isi form pengajuan konseling Anda</p>
              </div>
            </div>
          </div>
        </div>
      </div>


      <div className="max-w-3xl mx-auto px-6 pb-10 relative z-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100">
          <div className="space-y-6">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">NIPD</label>
              <input
                value={user.nipd || '-'}
                disabled
                className="w-full bg-gray-100 px-4 py-3 rounded-lg border border-gray-300 text-gray-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Lengkap</label>
              <input
                value={user.username || '-'}
                disabled
                className="w-full bg-gray-100 px-4 py-3 rounded-lg border border-gray-300 text-gray-700"
              />
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Kelas</label>
              <input
                value={user.kelas || '-'}
                disabled
                className="w-full bg-gray-100 px-4 py-3 rounded-lg border border-gray-300 text-gray-700"
              />
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Jadwal Dipilih</label>
              <div className="bg-blue-50 border-2 border-blue-300 px-4 py-3 rounded-lg">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="font-semibold text-blue-800">{hari || '-'}</span>
                  <span className="text-blue-600">—</span>
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold text-blue-800">{jam || '-'}</span>
                </div>
              </div>
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tipe Konseling <span className="text-red-500">*</span>
              </label>
              <select
                value={tipe}
                onChange={(e) => setTipe(e.target.value)}
                className="w-full bg-white px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                required
              >
                <option value="">-- Pilih Tipe Konseling --</option>
                {TIPE_LIST.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>


            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Keluhan / Cerita <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={5}
                value={keluhan}
                onChange={(e) => setKeluhan(e.target.value)}
                placeholder="Ceritakan permasalahanmu secara singkat..."
                className="w-full bg-white px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none resize-none"
                required
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                Jelaskan secara singkat masalah atau topik yang ingin Anda konsultasikan
              </p>
            </div>


            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-semibold transition-all ${
                loading 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Mengirim...
                </span>
              ) : (
                "Kirim Pengajuan"
              )}
            </button>
          </div>
        </div>


        <div className="mt-6 bg-blue-50/80 backdrop-blur-sm rounded-xl shadow-md p-6 border border-blue-200">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold text-blue-800 mb-1">Informasi Penting</p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Pengajuan akan diproses oleh konselor yang dipilih</li>
                <li>• Pastikan data yang Anda isi sudah benar</li>
                <li>• Anda akan mendapat notifikasi setelah pengajuan disetujui</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}