import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET() {
  try {
    // Query untuk menghitung total pengajuan
    const [pengajuanResult] = await connection.execute(
      "SELECT COUNT(*) as total FROM pengajuan_konseling"
    );

    // Query untuk menghitung total user
    const [userResult] = await connection.execute(
      "SELECT COUNT(*) as total FROM users"
    );

    // Query untuk menghitung jadwal aktif (yang berstatus 'terjadwal')
    // Berdasarkan skema database, jadwal_guru punya kolom status bukan tanggal
    const [jadwalResult] = await connection.execute(
      "SELECT COUNT(*) as total FROM jadwal_guru WHERE status = 'terjadwal'"
    );

    return NextResponse.json({
      success: true,
      totalPengajuan: pengajuanResult[0].total,
      totalUser: userResult[0].total,
      jadwalAktif: jadwalResult[0].total
    });

  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json({
      success: false,
      message: "Gagal mengambil statistik",
      error: error.message,
      totalPengajuan: 0,
      totalUser: 0,
      jadwalAktif: 0
    }, { status: 500 });
  }
}