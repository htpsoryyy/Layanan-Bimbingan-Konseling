"use client";

import { useState } from "react";
import Link from "next/link";

export default function LandingPage() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff4dd] px-6">
      <div className="relative w-full max-w-2xl">
        {/* Subtle decorative circles */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-[#c2dbff] opacity-10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#7b9ee8] opacity-10 rounded-full blur-2xl"></div>
        
        <div className="bg-gradient-to-br from-[#a8c8f5] to-[#92b8f0] rounded-3xl p-10 md:p-16 text-center shadow-xl relative overflow-hidden">
          {/* Subtle pattern overlay */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 left-0 w-full h-full" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '40px 40px'
            }}></div>
          </div>

          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-5 leading-tight">
              Selamat Datang di<br/>Website BK
            </h1>

            <p className="text-base md:text-lg text-gray-700 mb-10 max-w-xl mx-auto leading-relaxed">
              Temukan ruang aman untuk berkonsultasi, berbagi cerita, dan berkembang bersama.
            </p>

            <Link href="/login">
              <button 
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`bg-[#f5e6c8] text-gray-800 text-lg md:text-xl font-semibold px-10 py-3 rounded-2xl shadow-lg transition-all duration-300 ${
                  isHovered ? 'shadow-2xl transform scale-105 bg-[#e8d298]' : ''
                }`}
              >
                Mulai
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}