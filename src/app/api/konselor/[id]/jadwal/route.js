import { NextResponse } from "next/server";
import connection from "../../../../lib/database";

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "KONSELOR_ID_MISSING" },
        { status: 400 }
      );
    }

    const [rows] = await connection.query(
      `SELECT 
         j.id AS id,
         j.guru_id AS konselorId,
         j.hari,
         j.jam,
         j.status,
         j.siswa_id
       FROM jadwal_guru j
       WHERE j.guru_id = ?
       ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat'), j.jam`,
      [id]
    );

    return NextResponse.json(rows);
  } catch (err) {
    console.error("API GET /api/konselor/[id]/jadwal ERROR:", err);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { jadwal_id, hari, jam, status } = body;

    console.log("📝 Update jadwal:", { id, jadwal_id, hari, jam, status });

    // Validasi status
    if (!["tersedia", "terjadwal", "tidak_tersedia"].includes(status)) {
      return NextResponse.json(
        {
          error: "STATUS_INVALID",
          message: "Status harus tersedia/terjadwal/tidak_tersedia",
        },
        { status: 400 }
      );
    }

    // Jika jadwal_id ada, update langsung by ID
    if (jadwal_id) {
      const [result] = await connection.query(
        `UPDATE jadwal_guru 
         SET status = ? 
         WHERE id = ? AND guru_id = ?`,
        [status, jadwal_id, id]
      );

      if (result.affectedRows === 0) {
        return NextResponse.json(
          { error: "JADWAL_NOT_FOUND", message: "Jadwal tidak ditemukan" },
          { status: 404 }
        );
      }
    }
    // Jika tidak ada jadwal_id, cari by hari + jam
    else if (hari && jam) {
      const [result] = await connection.query(
        `UPDATE jadwal_guru 
         SET status = ? 
         WHERE guru_id = ? AND hari = ? AND jam = ?`,
        [status, id, hari, jam]
      );

      if (result.affectedRows === 0) {
        return NextResponse.json(
          { error: "JADWAL_NOT_FOUND", message: "Jadwal tidak ditemukan" },
          { status: 404 }
        );
      }
    } else {
      return NextResponse.json(
        {
          error: "INVALID_REQUEST",
          message: "Harus ada jadwal_id atau hari+jam",
        },
        { status: 400 }
      );
    }

    console.log("✅ Jadwal berhasil diupdate");

    return NextResponse.json({
      success: true,
      message: "Jadwal berhasil diupdate",
    });
  } catch (error) {
    console.error("❌ PUT jadwal error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}