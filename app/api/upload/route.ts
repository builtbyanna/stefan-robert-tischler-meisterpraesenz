import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import {
  getAttachmentSession,
  addAttachment,
} from "@/lib/db";

const TENANT_ID = process.env.TENANT_ID ?? "demo-tenant";
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

// POST /api/upload?session=<chat_session_id>
// Called from mobile QR upload page with a file
export async function POST(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("session");
    if (!sessionId) {
      return NextResponse.json(
        { error: "Keine Session-ID angegeben" },
        { status: 400 }
      );
    }

    // Validate the attachment session exists
    const attachmentSession = await getAttachmentSession(sessionId);
    if (!attachmentSession) {
      return NextResponse.json(
        { error: "Session abgelaufen oder ungültig" },
        { status: 410 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Keine Datei hochgeladen" },
        { status: 400 }
      );
    }

    if (files.length > 5) {
      return NextResponse.json(
        { error: "Maximal 5 Fotos erlaubt" },
        { status: 400 }
      );
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Dateityp ${file.type} nicht erlaubt` },
          { status: 400 }
        );
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "Datei zu groß (max. 10 MB)" },
          { status: 400 }
        );
      }

      const ext = file.name.split(".").pop() ?? "jpg";
      const filename = `leads/${TENANT_ID}/${sessionId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const blob = await put(filename, file, {
        access: "public",
        addRandomSuffix: false,
      });

      uploadedUrls.push(blob.url);
      
      // Add to lead_attachments with new structure
      await addAttachment({
        tenant_id: TENANT_ID,
        chat_session_id: sessionId,
        file_url: blob.url,
        file_type: 'image',
        file_size: file.size,
        uploaded_by: 'mobile',
      });
    }

    return NextResponse.json({
      success: true,
      urls: uploadedUrls,
      count: uploadedUrls.length,
    });
  } catch (error) {
    console.error("[upload POST]", error);
    return NextResponse.json(
      { error: "Upload fehlgeschlagen" },
      { status: 500 }
    );
  }
}
