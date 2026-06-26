import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const guruId = searchParams.get("guru_id");

    console.log('📥 [API] Request guru_id:', guruId);

    if (!guruId) {
      return NextResponse.json(
        { success: false, message: "guru_id wajib dikirim" },
        { status: 400 }
      );
    }

    // Ambil pengajuan yang sesuai guru_id (mengambil jadwal berdasarkan guru_id)
    const [rows] = await connection.query(
      `
      SELECT 
        pk.id,
        pk.deskripsi,
        pk.status,
        pk.tipe,
        pk.created_at,
        pk.nama_siswa,
        pk.kelas,

        pk.siswa_id,

        j.id AS jadwal_id,
        j.hari,
        j.jam

      FROM pengajuan_konseling pk
      JOIN jadwal_guru j ON pk.jadwal_id = j.id
      WHERE pk.guru_id = ?
      ORDER BY pk.created_at DESC
      `,
      [guruId]
    );

    console.log('📦 [API] Found rows:', rows.length);

    // Transform data ke format yang diharapkan komponen
    const formattedData = rows.map(row => ({
      id: row.id,
      siswa_id: row.siswa_id,
      jadwal_id: row.jadwal_id,
      deskripsi: row.deskripsi,
      status: row.status,
      tipe: row.tipe,
      created_at: row.created_at,
      hari: row.hari,
      jam: row.jam,
      siswa: {
        id: row.siswa_id,
        nama: row.nama_siswa,
        kelas: row.kelas
      }
    }));

    return NextResponse.json({
      success: true,
      data: formattedData,
      count: formattedData.length
    });

  } catch (error) {
    console.error("❌ Error GET /api/konselor/pengajuan:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Terjadi kesalahan server",
        error: error.message 
      },
      { status: 500 }
    );
  }
}