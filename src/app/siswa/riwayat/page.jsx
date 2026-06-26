"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RiwayatKonselingPage() {
  const router = useRouter();
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    let payload;
    try {
      payload = JSON.parse(atob(token.split(".")[1]));
      console.log('Token Payload:', payload);
    } catch (e) {
      router.push("/login");
      return;
    }
    
    const nipd = payload.nipd;
    console.log('NIPD from token:', nipd);

    if (!nipd) {
      console.error('NIPD tidak ditemukan di token');
      router.push("/login");
      return;
    }

    async function fetchData() {
      try {
        console.log('Fetching riwayat for NIPD:', nipd);
        const res = await fetch(`/api/siswa/riwayat?nipd=${nipd}`);
        const data = await res.json();
        console.log('Response dari API:', data);
        setRiwayat(data.success ? data.data : []);
      } catch (err) {
        console.error("Error:", err);
        setRiwayat([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [router]);

  function goBack() {
    if (typeof window !== 'undefined') {
      window.location.href = '/siswa/dashboard';
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat riwayat...</p>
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
              <h1 className="text-3xl font-bold text-gray-800">Riwayat Konseling</h1>
              <p className="text-gray-600 text-sm mt-1">Daftar konseling yang telah selesai</p>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 max-w-3xl mx-auto">
        {riwayat.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-12 text-center border border-blue-100">
            <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-lg font-semibold">Belum ada riwayat konseling</p>
            <p className="text-gray-400 text-sm mt-2">Riwayat akan muncul setelah konseling selesai</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {riwayat.map((item) => (
              <div key={item.id} className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 p-6 rounded-2xl shadow-md hover:shadow-lg hover:border-green-300 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center shadow-md">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{item.guru_nama}</h2>
                      <p className="text-sm text-gray-500">Konselor BK</p>
                    </div>
                  </div>

                  <span className="px-4 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    ✓ Selesai
                  </span>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl mb-3">
                  <p className="text-xs text-gray-600 font-semibold mb-1">Tanggal</p>
                  <p className="text-gray-800 font-medium">
                    {new Date(item.tanggal).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <p className="text-xs text-blue-600 font-semibold mb-2">Hasil Konseling</p>
                    <p className="text-gray-700 text-sm">{item.hasil || '-'}</p>
                  </div>

                  {item.kesimpulan && (
                    <div className="bg-yellow-50 p-4 rounded-xl">
                      <p className="text-xs text-yellow-600 font-semibold mb-2">Kesimpulan</p>
                      <p className="text-gray-700 text-sm">{item.kesimpulan}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}