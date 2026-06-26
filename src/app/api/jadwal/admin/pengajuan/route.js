import { NextResponse } from "next/server";
import connection from "../../../../lib/database";

export async function GET() {
  try {
    const [rows] = await connection.query(`
      SELECT 
        p.id,
        u.username AS nama_siswa,
        u.kelas AS kelas,
        gp.nama AS konselor_nama,
        p.tipe,
        p.deskripsi,
        p.status,
        p.created_at
      FROM pengajuan_konseling p
      LEFT JOIN users u ON p.siswa_id = u.id
      LEFT JOIN guru_profil gp ON p.guru_id = gp.id
      ORDER BY p.created_at DESC
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET pengajuan admin error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}