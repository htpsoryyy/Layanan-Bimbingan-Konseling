import { NextResponse } from "next/server";
import connection from "../../lib/database";

export async function GET() {
  try {
    const [rows] = await connection.query(
      `SELECT id, nama, motivasi, foto FROM guru_profil ORDER BY id`
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/konselor error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}