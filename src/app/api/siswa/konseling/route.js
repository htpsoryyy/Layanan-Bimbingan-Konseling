import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function POST(req) {
  try {
    const { siswa_id, konselor_id, jadwal_id, guru_id, nama_siswa, kelas, tipe, deskripsi } =
      await req.json();

    await connection.query(
      `INSERT INTO pengajuan 
      (siswa_id, konselor_id, jadwal_id, guru_id, nama_siswa, kelas, tipe, deskripsi, status, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'terjadwal', NOW())`,
      [siswa_id, konselor_id, jadwal_id, guru_id, nama_siswa, kelas, tipe, deskripsi]
    );

    await connection.query(
      `UPDATE jadwal_guru SET status='terisi', siswa_id=? WHERE id=?`,
      [siswa_id, jadwal_id]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
