import { NextResponse } from "next/server";
import connection from "../../../../../lib/database";

export async function POST(req, { params }) {
  const { jadwalId } = params;

  try {
    // 1) Update pengajuan_konseling
    await connection.query(
      "UPDATE pengajuan_konseling SET status='selesai' WHERE jadwal_id=?",
      [jadwalId]
    );

    // 2) Update jadwal_guru
    await connection.query(
      "UPDATE jadwal_guru SET status='selesai' WHERE id=?",
      [jadwalId]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("ERROR UPDATE:", err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
