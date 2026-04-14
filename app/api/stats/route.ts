import { NextRequest, NextResponse } from "next/server";
import { getLeadStats, getLeadsPerDay, getLeadsByService, getSessionByToken } from "@/lib/db";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("session_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const session = await getSessionByToken(token);
  if (!session) {
    return NextResponse.json({ error: "Session abgelaufen" }, { status: 401 });
  }

  try {
    const [stats, perDay, byService] = await Promise.all([
      getLeadStats(session.tenant_id),
      getLeadsPerDay(session.tenant_id),
      getLeadsByService(session.tenant_id),
    ]);

    return NextResponse.json({ stats, perDay, byService });
  } catch (error) {
    console.error("[stats GET]", error);
    return NextResponse.json({ error: "Fehler beim Laden" }, { status: 500 });
  }
}
