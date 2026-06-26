import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req, { params }) {
  try {
   
    const { id } = await params;

    const [rows] = await connection.query(
      "SELECT * FROM guru_profil WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "KONSELOR_NOT_FOUND" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (err) {
    console.error("GET /konselor/:id error:", err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
