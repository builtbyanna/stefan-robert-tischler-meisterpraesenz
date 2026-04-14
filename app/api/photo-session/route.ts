import { NextRequest, NextResponse } from "next/server";
import { createPhotoSession, getPhotoSession } from "@/lib/db";
import { randomUUID } from "crypto";

const TENANT_ID = process.env.TENANT_ID ?? "demo-tenant";

// POST – Create a new photo session, returns session ID for QR-Code
export async function POST(req: NextRequest) {
  try {
    const { chat_session_id } = await req.json().catch(() => ({}));
    const id = chat_session_id ?? randomUUID();

    const session = await createPhotoSession(TENANT_ID, id);

    const uploadUrl = `${req.nextUrl.origin}/upload/${session.chat_session_id}`;

    return NextResponse.json({
      session_id: session.chat_session_id,
      upload_url: uploadUrl,
      expires_at: session.expires_at,
    });
  } catch (error) {
    console.error("[photo-session POST]", error);
    return NextResponse.json({ error: "Fehler beim Erstellen" }, { status: 500 });
  }
}

// GET – Poll session status (chat widget polls this to detect when photos arrive)
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session");
  if (!sessionId) {
    return NextResponse.json({ error: "Keine Session-ID" }, { status: 400 });
  }

  const session = await getPhotoSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: "Session nicht gefunden" }, { status: 404 });
  }

  return NextResponse.json({
    session_id: session.chat_session_id,
    photos: session.photos ?? [],
    is_complete: session.is_complete,
    expires_at: session.expires_at,
  });
}
