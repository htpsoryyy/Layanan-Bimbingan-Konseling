"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function DashboardCard({ title, desc, href, icon, color }) {
  const bgColorClass = 
    color === "blue" ? "bg-blue-400" :
    color === "purple" ? "bg-purple-400" :
    "bg-green-400";

  return (
    <Link href={href} className="block group">
      <div className="bg-white backdrop-blur-sm border-2 border-gray-200 rounded-2xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 hover:border-blue-300 transition-all duration-300 cursor-pointer h-full">
        <div className={`w-16 h-16 ${bgColorClass} rounded-xl flex items-center justify-center text-white mb-4 shadow-md group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">{title}</h2>
        <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
        
        <div className="mt-4 flex items-center text-blue-600 font-semibold text-sm group-hover:text-blue-700">
          Buka
          <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

function KonselorCard({ id, name, quote, foto }) {
  const router = useRouter();

  return (
    <div className="bg-white backdrop-blur-sm border-2 border-gray-200 rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 hover:border-blue-300 transition-all duration-300 overflow-hidden">
      <div className="flex items-center gap-6 p-6">
        <div className="relative flex-shrink-0">
          <img
            src={foto}
            alt={name}
            className="w-20 h-20 rounded-full object-cover shadow-lg border-4 border-white"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-gray-800 mb-2">{name}</h3>
          <p className="text-sm text-gray-600 italic leading-relaxed">"{quote}"</p>
        </div>

        <button
          onClick={() => router.push(`/siswa/konselordetail/${id}`)}
          className="flex-shrink-0 w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:scale-110 transition-all duration-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function ListKonselorSection() {
  const konselors = [
    {
      id: 1,
      name: "Ricky Sudrajat",
      quote: "Tidak ada hidup tanpa masalah dan tidak ada perjuangan tanpa rasa lelah.",
      foto: "/assets/Profile.jpg",
    },
    {
      id: 2,
      name: "Ika Rafika",
      quote: "Jangan bandingkan perjalananmu dengan orang lain.",
      foto: "/assets/Profile.jpg",
    },
    {
      id: 3,
      name: "Heni Siswati",
      quote: "Kalau kamu merasa bingung, bicarakan. Kamu nggak harus menghadapinya sendirian.",
      foto: "/assets/Profile.jpg",
    },
    {
      id: 4,
      name: "Kasandra F.",
      quote: "Hari ini kamu punya kesempatan baru untuk jadi sedikit lebih baik dari kemarin.",
      foto: "/assets/Profile.jpg",
    },
    {
      id: 5,
      name: "Nadya A.",
      quote: "Kamu layak bahagia, layak berkembang, dan layak dicinta.",
      foto: "/assets/Profile.jpg",
    },
  ];

  return (
    <section className="mt-12 relative z-10">
      <div className="bg-white backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100 mb-6">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Daftar Konselor
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {konselors.map((k) => (
          <KonselorCard
            key={k.id}
            id={k.id}
            name={k.name}
            quote={k.quote}
            foto={k.foto}
          />
        ))}
      </div>
    </section>
  );
}

export default function DashboardSiswa() {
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
        nama: payload.username,
        nipd: payload.nipd,
        kelas: payload.kelas ?? "-",
        role: payload.role,
      });
    } catch (err) {
      console.error("Token rusak:", err);
      router.push("/login");
    }
  }, [router]);

  if (!siswa) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-blue-50 px-6 md:px-16 py-12 font-sans relative overflow-hidden">
      {/* Dekorasi Background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-100 rounded-full blur-3xl opacity-40" />

      {/* HEADER */}
      <div className="relative z-10 mb-12">
        <div className="bg-white backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Dashboard Siswa</h1>
              <p className="text-gray-600 text-md mt-2">Selamat datang, {siswa.nama}</p>
            </div>
          </div>
        </div>
      </div>

      {/* MENU 3 CARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        <DashboardCard
          title="Jadwal Konseling"
          desc="Cek jadwal konseling yang telah diterima dan atur waktu pertemuan."
          href="/siswa/jadwal"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          color="blue"
        />

        <DashboardCard
          title="Riwayat Konseling"
          desc="Lihat riwayat dan catatan konseling sebelumnya untuk tracking progres."
          href="/siswa/riwayat"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          color="purple"
        />

        <DashboardCard
          title="Profil"
          desc="Kelola dan lihat informasi akun siswa serta pengaturan lainnya."
          href="/siswa/profile"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          color="green"
        />
      </div>

      {/* LIST KONSELOR */}
      <ListKonselorSection />
    </main>
  );
}