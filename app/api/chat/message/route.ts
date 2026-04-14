import { NextRequest, NextResponse } from "next/server";
import { getChatSession, addChatMessage, updateChatSession } from "@/lib/db";

// POST /api/chat/message - Loggt eine Chat-Nachricht
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { session_token, role, content, message_type, metadata, current_step } = body;

    if (!session_token || !role || !content) {
      return NextResponse.json(
        { success: false, error: "session_token, role und content sind erforderlich" },
        { status: 400 }
      );
    }

    // Session abrufen
    const session = await getChatSession(session_token);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Session nicht gefunden" },
        { status: 404 }
      );
    }

    // Nachricht speichern
    const message = await addChatMessage(session.id, {
      role,
      content,
      message_type: message_type ?? "text",
      metadata: metadata ?? {},
    });

    // Optional: Current step updaten
    if (current_step) {
      await updateChatSession(session_token, { current_step });
    }

    return NextResponse.json({
      success: true,
      message_id: message.id,
    });
  } catch (error) {
    console.error("[chat/message] Error:", error);
    return NextResponse.json(
      { success: false, error: "Fehler beim Speichern der Nachricht" },
      { status: 500 }
    );
  }
}
