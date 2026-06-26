import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET() {
  try {
    const [rows] = await connection.query(
      `SELECT id, username, email, nipd, kelas, role, created_at 
       FROM users 
       WHERE role IN ('siswa', 'guru')
       ORDER BY role, username`
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET users error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}