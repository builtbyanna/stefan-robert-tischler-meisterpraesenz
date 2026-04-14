import { NextResponse } from "next/server";
import { createChatSession } from "@/lib/db";
import { randomUUID } from "crypto";

const TENANT_ID = process.env.TENANT_ID ?? "demo-tenant";

// POST /api/chat/start - Startet eine neue Chat-Session
export async function POST() {
  try {
    const sessionToken = randomUUID();
    
    const session = await createChatSession(TENANT_ID, sessionToken);
    
    return NextResponse.json({
      success: true,
      session_token: sessionToken,
      session_id: session.id,
    });
  } catch (error) {
    console.error("[chat/start] Error:", error);
    return NextResponse.json(
      { success: false, error: "Fehler beim Starten der Chat-Session" },
      { status: 500 }
    );
  }
}
