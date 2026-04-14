import { NextRequest, NextResponse } from "next/server";
import { getSessionByToken, getTenantSettings } from "@/lib/db";

// GET - Tenant Settings abrufen (nur mit gültiger Session)
export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("session_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
    }
    
    const session = await getSessionByToken(token);
    if (!session) {
      return NextResponse.json({ error: "Session abgelaufen" }, { status: 401 });
    }

    const settings = await getTenantSettings(session.tenant_id);
    
    return NextResponse.json({ 
      settings: settings ?? {
        tenant_id: session.tenant_id,
        package: "starter",
        unipile_connected: false,
      }
    });
  } catch (error) {
    console.error("[tenant/settings GET]", error);
    return NextResponse.json({ error: "Fehler beim Laden" }, { status: 500 });
  }
}
