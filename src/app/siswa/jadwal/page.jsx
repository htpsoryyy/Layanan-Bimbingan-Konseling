"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function JadwalPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [jadwalList, setJadwalList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      alert("Session tidak ditemukan. Silakan login kembali.");
      router.push("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser(payload);
    } catch (e) {
      console.error("Error parsing token:", e);
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    if (!user?.nipd) return;

    async function fetchJadwal() {
      try {
        const res = await fetch(`/api/siswa/jadwal?nipd=${user.nipd}`);
        const data = await res.json();

        if (data.success && data.data) {
          setJadwalList(data.data);
        } else if (Array.isArray(data)) {
          setJadwalList(data);
        } else {
          setJadwalList([]);
        }
      } catch (error) {
        console.error("Error fetching jadwal:", error);
        setJadwalList([]);
      } finally {
        setLoading(false);
      }
    }

    fetchJadwal();
  }, [user]);

  const formatTipe = (tipe) => {
    const tipeMap = {
      'sosial': 'Sosial',
      'kelompok': 'Kelompok',
      'pribadi': 'Pribadi',
      'pendidikan': 'Pendidikan'
    };
    return tipeMap[tipe] || tipe;
  };

  function goBack() {
    if (typeof window !== 'undefined') {
      window.location.href = '/siswa/dashboard';
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat jadwal...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 px-6 py-10 relative overflow-hidden">
      {/* Dekorasi Background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />

      {/* HEADER */}
      <div className="relative z-10 mb-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100 max-w-3xl mx-auto">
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
              <h1 className="text-3xl font-bold text-gray-800">Jadwal Konseling</h1>
              <p className="text-gray-600 text-sm mt-1">Daftar jadwal konseling Anda</p>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 max-w-3xl mx-auto">
        {jadwalList.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-12 text-center border border-blue-100">
            <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-gray-500 text-lg font-semibold">Belum ada jadwal konseling</p>
            <p className="text-gray-400 text-sm mt-2">Jadwal akan muncul di sini setelah pengajuan disetujui</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {jadwalList.map((jadwal) => (
              <div key={jadwal.id} className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 p-6 rounded-2xl shadow-md hover:shadow-lg hover:border-blue-300 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{jadwal.guru_nama}</h2>
                      <p className="text-sm text-gray-500">Konselor BK</p>
                    </div>
                  </div>

                  <span className="px-4 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                    Terjadwal
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <p className="text-xs text-blue-600 font-semibold mb-1">Hari</p>
                    <p className="text-gray-800 font-medium">{jadwal.hari}</p>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-xl">
                    <p className="text-xs text-purple-600 font-semibold mb-1">Jam</p>
                    <p className="text-gray-800 font-medium">{jadwal.jam}</p>
                  </div>
                </div>

                <div className="bg-indigo-50 p-4 rounded-xl">
                  <p className="text-xs text-indigo-600 font-semibold mb-2">Tipe Konseling</p>
                  <p className="text-gray-800 font-medium">{formatTipe(jadwal.tipe)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}