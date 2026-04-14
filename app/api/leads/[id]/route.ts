import { NextRequest, NextResponse } from "next/server";
import {
  getLeadById,
  updateLeadStatus,
  updateLeadNotes,
  getSessionByToken,
  getChatMessagesByLeadId,
  getChatSessionByLeadId,
} from "@/lib/db";

async function getAuth(req: NextRequest) {
  const token = req.cookies.get("session_token")?.value;
  if (!token) return null;
  return getSessionByToken(token);
}

// GET - Einzelnen Lead abrufen
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuth(req);
  if (!session) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const { id } = await params;
  const lead = await getLeadById(id, session.tenant_id);
  if (!lead) {
    return NextResponse.json({ error: "Lead nicht gefunden" }, { status: 404 });
  }
  
  // Chat-Verlauf abrufen wenn vorhanden
  let chatMessages: unknown[] = [];
  let chatSession = null;
  try {
    chatSession = await getChatSessionByLeadId(id);
    if (chatSession) {
      chatMessages = await getChatMessagesByLeadId(id);
    }
  } catch (e) {
    // Chat-Verlauf ist optional
  }
  
  return NextResponse.json({ lead, chatMessages, chatSession });
}

// PATCH - Lead aktualisieren (Status & Notizen)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuth(req);
  if (!session) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    let lead;

    if (body.status !== undefined) {
      lead = await updateLeadStatus(id, session.tenant_id, body.status);
    }
    if (body.notes !== undefined) {
      lead = await updateLeadNotes(id, session.tenant_id, body.notes);
    }

    if (!lead) {
      return NextResponse.json({ error: "Lead nicht gefunden" }, { status: 404 });
    }

    return NextResponse.json({ success: true, lead });
  } catch (error) {
    console.error("[lead PATCH]", error);
    return NextResponse.json({ error: "Fehler beim Aktualisieren" }, { status: 500 });
  }
}
