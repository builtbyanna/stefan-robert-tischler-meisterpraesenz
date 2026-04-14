import { NextRequest, NextResponse } from "next/server";
import { updateChatSession } from "@/lib/db";

// POST /api/chat/complete - Markiert Chat-Session als abgeschlossen und verknüpft mit Lead
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { session_token, lead_id, status } = body;

    if (!session_token) {
      return NextResponse.json(
        { success: false, error: "session_token ist erforderlich" },
        { status: 400 }
      );
    }

    const session = await updateChatSession(session_token, {
      lead_id: lead_id ?? null,
      status: status ?? "completed",
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Session nicht gefunden" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error("[chat/complete] Error:", error);
    return NextResponse.json(
      { success: false, error: "Fehler beim Abschließen der Session" },
      { status: 500 }
    );
  }
}
