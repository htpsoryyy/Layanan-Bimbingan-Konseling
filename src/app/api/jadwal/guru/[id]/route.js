import { NextResponse } from "next/server";
import connection from "../../../../lib/database";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    console.log("ID JADWAL UNTUK GURU:", id);

    const [rows] = await connection.query(
      "SELECT * FROM jadwal WHERE guru_id = ?",
      [id]
    );

    console.log("HASIL JADWAL:", rows);

    return NextResponse.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}