import { NextRequest, NextResponse } from "next/server";
import { createLead, getLeads, getSessionByToken } from "@/lib/db";

const TENANT_ID = process.env.TENANT_ID ?? "demo-tenant";

// POST - Neuen Lead anlegen (öffentlich, vom Chat-Widget & Kontaktformular)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    console.log("[v0] POST /api/leads - Received body:", JSON.stringify(body, null, 2));
    console.log("[v0] Using TENANT_ID:", TENANT_ID);

    if (!body.phone && !body.email) {
      console.log("[v0] Validation failed: No phone or email");
      return NextResponse.json(
        { success: false, error: "Telefon oder E-Mail erforderlich" },
        { status: 400 }
      );
    }

    const leadData = {
      tenant_id: TENANT_ID,
      name: body.name,
      phone: body.phone,
      email: body.email,
      service: body.service,
      urgency: body.urgency,
      message: body.message,
      photos: body.photos ?? [],
      source: body.source ?? "chat",
      page_url: body.page_url ?? req.headers.get("referer") ?? undefined,
      whatsapp_consent: body.whatsapp_consent ?? false,
      funnel_data: body.funnel_data ?? {},
      // Neue Felder
      address: body.address,
      postal_code: body.postal_code,
      city: body.city,
      problem_description: body.problem_description,
      desired_date: body.desired_date,
      desired_time_slot: body.desired_time_slot,
      property_type: body.property_type,
      whatsapp_number: body.whatsapp_number,
      preferred_contact_method: body.preferred_contact_method,
      device_type: body.device_type,
      chat_session_id: body.chat_session_id,
    };
    
    const lead = await createLead(leadData);

    // WhatsApp Benachrichtigung (non-blocking via Unipile)
    if (process.env.UNIPILE_API_KEY && process.env.UNIPILE_ACCOUNT_ID) {
      notifyHandwerkerWhatsApp(lead).catch((e) =>
        console.error("[WhatsApp notify]", e)
      );
    }

    return NextResponse.json({ success: true, lead });
  } catch (error) {
    console.error("[leads POST]", error);
    return NextResponse.json(
      { success: false, error: "Fehler beim Speichern" },
      { status: 500 }
    );
  }
}

// GET - Leads abrufen (nur mit gültiger Session)
export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("session_token")?.value;
    console.log("[v0] GET /api/leads - Token:", token ? "present" : "missing");
    
    if (!token) {
      console.log("[v0] No session token found in cookies");
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
    }
    
    const session = await getSessionByToken(token);
    console.log("[v0] Session lookup result:", session ? { tenant_id: session.tenant_id, user_id: session.user_id } : "null");
    
    if (!session) {
      console.log("[v0] Session not found or expired");
      return NextResponse.json({ error: "Session abgelaufen" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") ?? "all";
    
    console.log("[v0] Fetching leads for tenant:", session.tenant_id, "status:", status);
    
    const leads = await getLeads(session.tenant_id, status);
    
    console.log("[v0] Found", leads.length, "leads");

    return NextResponse.json({ leads, total: leads.length });
  } catch (error) {
    console.error("[leads GET] Error:", error);
    return NextResponse.json({ error: "Fehler beim Laden" }, { status: 500 });
  }
}

// Unipile WhatsApp Benachrichtigung an Handwerker
async function notifyHandwerkerWhatsApp(lead: Record<string, unknown>) {
  const urgencyMap: Record<string, string> = {
    notfall: "NOTFALL",
    zeitnah: "Zeitnah",
    planbar: "Planbar",
  };
  const urgency = urgencyMap[lead.urgency as string] ?? "Nicht angegeben";

  const text =
    `Neue Anfrage!\n\n` +
    `Name: ${lead.name ?? "Unbekannt"}\n` +
    `Tel: ${lead.phone ?? "-"}\n` +
    `Service: ${lead.service ?? "-"}\n` +
    `Dringlichkeit: ${urgency}\n` +
    (lead.message ? `Nachricht: ${lead.message}\n` : "") +
    `\nEingegangen: ${new Date().toLocaleString("de-DE")}`;

  await fetch("https://api2.unipile.com:13146/api/v1/chats", {
    method: "POST",
    headers: {
      "X-API-KEY": process.env.UNIPILE_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      account_id: process.env.UNIPILE_ACCOUNT_ID,
      text,
      attendees_ids: [process.env.NOTIFICATION_WHATSAPP_PHONE],
    }),
  });
}
