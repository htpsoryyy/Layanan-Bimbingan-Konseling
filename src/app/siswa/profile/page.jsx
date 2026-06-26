"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilPage() {
  const router = useRouter();
  const [siswa, setSiswa] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      if (payload.role !== "siswa") {
        router.push("/login");
        return;
      }

      setSiswa({
        id: payload.id,
        nama: payload.nama ?? payload.username,
        nipd: payload.nipd,
        kelas: payload.kelas,
      });
    } catch (err) {
      console.error("Token error:", err);
      router.push("/login");
    }
  }, [router]);

  async function handleLogout() {
    try {

      localStorage.removeItem("token");
      await fetch('/api/auth/logout', { method: 'POST' });
      
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/login';
    }
  }

  function goBack() {
    if (typeof window !== 'undefined') {
      window.location.href = '/siswa/dashboard';
    }
  }

  if (!siswa) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 px-6 py-10 relative overflow-hidden">

      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />


      <div className="relative z-10 mb-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100 max-w-2xl mx-auto">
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
              <h1 className="text-3xl font-bold text-gray-800">Profil Siswa</h1>
              <p className="text-gray-600 text-sm mt-1">Informasi akun Anda</p>
            </div>
          </div>
        </div>
      </div>


      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-blue-100 overflow-hidden">
          

          <div className="bg-gradient-to-r from-blue-400 to-blue-500 p-8 text-center">
            <div className="w-24 h-24 bg-white rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">{siswa.nama}</h2>
            <p className="text-blue-100 mt-1">Kelas {siswa.kelas}</p>
          </div>


          <div className="p-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Informasi Detail
            </h3>

            <div className="space-y-3">
              <div className="bg-white border-2 border-blue-200 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-600">Nama Lengkap</p>
                </div>
                <p className="text-gray-800 font-medium ml-11">{siswa.nama}</p>
              </div>

              <div className="bg-white border-2 border-purple-200 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-600">NIPD</p>
                </div>
                <p className="text-gray-800 font-medium ml-11">{siswa.nipd}</p>
              </div>

              <div className="bg-white border-2 border-green-200 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-600">Kelas</p>
                </div>
                <p className="text-gray-800 font-medium ml-11">{siswa.kelas}</p>
              </div>
            </div>


            <div className="mt-8 pt-6 border-t-2 border-gray-100">
              <button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}