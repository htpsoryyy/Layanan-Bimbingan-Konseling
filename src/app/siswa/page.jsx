"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function DashboardCard({ title, desc, href }) {
  return (
    <Link href={href} className="block">
      <div
        className="
          bg-[#AAC4F5] border border-[#96B6F4]
          rounded-lg shadow-md p-14 mt-6
          hover:shadow-xl hover:scale-[1.02]
          transition-all duration-200 cursor-pointer
        "
      >
        <h2 className="text-xl font-bold text-[#1a1a1a] mb-2">{title}</h2>
        <p className="text-[#1a1a1a] text-sm leading-relaxed">{desc}</p>
      </div>
    </Link>
  );
}

function KonselorCard({ id, name, quote, foto }) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/siswa/konselordetail/${id}`)}
      className="
        flex items-center gap-6 bg-[#F9F2D2] p-6 rounded-3xl shadow-md
        hover:shadow-xl hover:scale-[1.02]
        transition-all duration-200 cursor-pointer
      "
    >
      <img
        src={foto}
        alt={name}
        className="w-24 h-24 rounded-full object-cover shadow"
      />

      <div className="flex-1">
        <h3 className="text-xl font-bold">{name}</h3>
        <p className="text-sm mt-2">{quote}</p>
      </div>

      <div
        className="
          w-10 h-10 flex items-center justify-center border rounded-full
          hover:bg-black hover:text-white transition-all duration-200
        "
      >
        ➜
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
    <section className="mt-20">
      <h2 className="text-2xl font-bold mb-10 text-[#1a1a1a]">Konselor</h2>

      <div className="flex flex-col gap-10">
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
      <div className="min-h-screen flex items-center justify-center text-xl">
        Loading...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white px-6 md:px-16 py-12 relative font-serif">

      {/* HEADER */}
      <div className="text-center mb-10 relative z-10 mt-6">
        <h1 className="text-4xl font-bold text-black drop-shadow-sm">
          Selamat Datang
        </h1>

        <p className="text-2xl font-bold text-blue-900 drop-shadow-sm mt-2">
          {siswa.nama}
        </p>
      </div>

      {/* MENU CARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">

        <DashboardCard
          title="Jadwal Konseling"
          desc="Cek jadwal konseling yang telah diterima."
          href="/siswa/jadwal"
        />

        <DashboardCard
          title="Riwayat Konseling"
          desc="Lihat riwayat dan catatan konseling sebelumnya."
          href="/siswa/riwayat"
        />

        <DashboardCard
          title="Profil"
          desc="Kelola dan lihat informasi akun siswa."
          href="/siswa/profile"
        />

      </div>

      {/* LIST KONSELOR */}
      <ListKonselorSection />

    </main>
  );
}
