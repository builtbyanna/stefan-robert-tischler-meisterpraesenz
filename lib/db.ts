import { neon } from '@neondatabase/serverless'

// Lazy initialization to prevent build-time errors
let _sql: ReturnType<typeof neon> | null = null

function getSQL() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set. Please add the Neon integration.')
    }
    _sql = neon(process.env.DATABASE_URL)
  }
  return _sql
}

// Export a function that lazily initializes the connection
export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  return getSQL()(strings, ...values)
}

// ─── LEADS ───────────────────────────────────────────────────────────────────

export async function createLead(data: {
  tenant_id: string
  name?: string
  phone?: string
  email?: string
  service?: string
  urgency?: string
  message?: string
  photos?: string[]
  source?: string
  page_url?: string
  whatsapp_consent?: boolean
  funnel_data?: Record<string, unknown>
  // Neue Felder
  address?: string
  postal_code?: string
  city?: string
  problem_description?: string
  desired_date?: string
  desired_time_slot?: string
  property_type?: string
  whatsapp_number?: string
  preferred_contact_method?: string
  device_type?: string
  chat_session_id?: string
}) {
  const rows = await sql`
    INSERT INTO leads (
      tenant_id, name, phone, email, service, urgency, message,
      photos, source, page_url, whatsapp_consent, funnel_data,
      address, postal_code, city, problem_description, desired_date,
      desired_time_slot, property_type, whatsapp_number, preferred_contact_method,
      device_type, chat_session_id
    ) VALUES (
      ${data.tenant_id},
      ${data.name ?? null},
      ${data.phone ?? null},
      ${data.email ?? null},
      ${data.service ?? null},
      ${data.urgency ?? null},
      ${data.message ?? null},
      ${JSON.stringify(data.photos ?? [])},
      ${data.source ?? 'chat'},
      ${data.page_url ?? null},
      ${data.whatsapp_consent ?? false},
      ${JSON.stringify(data.funnel_data ?? {})},
      ${data.address ?? null},
      ${data.postal_code ?? null},
      ${data.city ?? null},
      ${data.problem_description ?? null},
      ${data.desired_date ?? null},
      ${data.desired_time_slot ?? null},
      ${data.property_type ?? null},
      ${data.whatsapp_number ?? null},
      ${data.preferred_contact_method ?? null},
      ${data.device_type ?? null},
      ${data.chat_session_id ?? null}
    )
    RETURNING *
  `
  return rows[0]
}

export async function getLeads(tenant_id: string, status?: string) {
  if (status && status !== 'all') {
    return sql`
      SELECT * FROM leads
      WHERE tenant_id = ${tenant_id} AND status = ${status}
      ORDER BY created_at DESC
    `
  }
  return sql`
    SELECT * FROM leads
    WHERE tenant_id = ${tenant_id}
    ORDER BY created_at DESC
  `
}

export async function getLeadById(id: string, tenant_id: string) {
  const rows = await sql`
    SELECT * FROM leads
    WHERE id = ${id} AND tenant_id = ${tenant_id}
  `
  return rows[0] ?? null
}

export async function updateLeadStatus(id: string, tenant_id: string, status: string) {
  const rows = await sql`
    UPDATE leads
    SET status = ${status},
        contacted_at = CASE WHEN ${status} = 'contacted' AND contacted_at IS NULL THEN NOW() ELSE contacted_at END
    WHERE id = ${id} AND tenant_id = ${tenant_id}
    RETURNING *
  `
  return rows[0]
}

export async function updateLeadNotes(id: string, tenant_id: string, notes: string) {
  const rows = await sql`
    UPDATE leads SET notes = ${notes}
    WHERE id = ${id} AND tenant_id = ${tenant_id}
    RETURNING *
  `
  return rows[0]
}

export async function addPhotosToLead(id: string, tenant_id: string, photos: string[]) {
  const rows = await sql`
    UPDATE leads SET photos = ${JSON.stringify(photos)}
    WHERE id = ${id} AND tenant_id = ${tenant_id}
    RETURNING *
  `
  return rows[0]
}

export async function getLeadStats(tenant_id: string) {
  const rows = await sql`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'new')::int AS new_count,
      COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS this_week,
      COUNT(*) FILTER (WHERE status = 'won')::int AS won,
      COUNT(*) FILTER (WHERE urgency = 'notfall')::int AS urgent,
      COUNT(*) FILTER (WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW()))::int AS this_month,
      COUNT(*) FILTER (WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW() - INTERVAL '1 month'))::int AS last_month
    FROM leads
    WHERE tenant_id = ${tenant_id}
  `
  return rows[0]
}

export async function getLeadsPerDay(tenant_id: string, days = 30) {
  return sql`
    SELECT
      DATE_TRUNC('day', created_at)::date AS date,
      COUNT(*)::int AS count
    FROM leads
    WHERE tenant_id = ${tenant_id}
      AND created_at >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1 ASC
  `
}

export async function getLeadsByService(tenant_id: string) {
  return sql`
    SELECT service, COUNT(*)::int AS count
    FROM leads
    WHERE tenant_id = ${tenant_id} AND service IS NOT NULL
    GROUP BY service
    ORDER BY count DESC
  `
}

// ─── USERS ───────────────────────────────────────────────────────────────────

export async function getUserByEmail(email: string) {
  const rows = await sql`
    SELECT * FROM users WHERE email = ${email} AND is_active = true
  `
  return rows[0] ?? null
}

export async function getUserById(id: string) {
  const rows = await sql`
    SELECT id, tenant_id, email, name, role, is_active, created_at, last_login_at
    FROM users WHERE id = ${id}
  `
  return rows[0] ?? null
}

export async function createUser(data: {
  tenant_id: string
  email: string
  password_hash: string
  name?: string
  role?: string
}) {
  const rows = await sql`
    INSERT INTO users (tenant_id, email, password_hash, name, role)
    VALUES (${data.tenant_id}, ${data.email}, ${data.password_hash}, ${data.name ?? null}, ${data.role ?? 'admin'})
    RETURNING id, tenant_id, email, name, role, created_at
  `
  return rows[0]
}

export async function updateLastLogin(id: string) {
  await sql`UPDATE users SET last_login_at = NOW() WHERE id = ${id}`
}

// ─── USER SESSIONS ───────────────────────────────────────────────────────────

export async function createSession(user_id: string, tenant_id: string, token: string) {
  const rows = await sql`
    INSERT INTO user_sessions (user_id, tenant_id, token, expires_at)
    VALUES (${user_id}, ${tenant_id}, ${token}, NOW() + INTERVAL '30 days')
    RETURNING *
  `
  return rows[0]
}

export async function getSessionByToken(token: string) {
  const rows = await sql`
    SELECT s.*, u.email, u.name, u.role
    FROM user_sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ${token} AND s.expires_at > NOW()
  `
  return rows[0] ?? null
}

export async function deleteSession(token: string) {
  await sql`DELETE FROM user_sessions WHERE token = ${token}`
}

export async function deleteExpiredSessions() {
  await sql`DELETE FROM user_sessions WHERE expires_at < NOW()`
}

// ─── TENANT SETTINGS ─────────────────────────────────────────────────────────

export async function getTenantSettings(tenant_id: string) {
  const rows = await sql`
    SELECT * FROM tenant_settings WHERE tenant_id = ${tenant_id}
  `
  return rows[0] ?? null
}

export async function upsertTenantSettings(data: {
  tenant_id: string
  company_name?: string
  notification_email?: string
  notification_whatsapp?: string
  unipile_account_id?: string
  unipile_connected?: boolean
  reminder_1_hours?: number
  reminder_2_hours?: number
  reminder_3_hours?: number
  package?: string
}) {
  const rows = await sql`
    INSERT INTO tenant_settings (
      tenant_id, company_name, notification_email, notification_whatsapp,
      unipile_account_id, unipile_connected, reminder_1_hours, reminder_2_hours,
      reminder_3_hours, package
    ) VALUES (
      ${data.tenant_id},
      ${data.company_name ?? 'Mein Betrieb'},
      ${data.notification_email ?? null},
      ${data.notification_whatsapp ?? null},
      ${data.unipile_account_id ?? null},
      ${data.unipile_connected ?? false},
      ${data.reminder_1_hours ?? 2},
      ${data.reminder_2_hours ?? 6},
      ${data.reminder_3_hours ?? 24},
      ${data.package ?? 'starter'}
    )
    ON CONFLICT (tenant_id) DO UPDATE SET
      company_name = EXCLUDED.company_name,
      notification_email = EXCLUDED.notification_email,
      notification_whatsapp = EXCLUDED.notification_whatsapp,
      unipile_account_id = EXCLUDED.unipile_account_id,
      unipile_connected = EXCLUDED.unipile_connected,
      reminder_1_hours = EXCLUDED.reminder_1_hours,
      reminder_2_hours = EXCLUDED.reminder_2_hours,
      reminder_3_hours = EXCLUDED.reminder_3_hours,
      package = EXCLUDED.package
    RETURNING *
  `
  return rows[0]
}

// ─── CHAT SESSIONS ───────────────────────────────────────────────────────────

export async function createChatSession(tenant_id: string, session_token: string) {
  const rows = await sql`
    INSERT INTO chat_sessions (tenant_id, session_token, status)
    VALUES (${tenant_id}, ${session_token}, 'active')
    RETURNING *
  `
  return rows[0]
}

export async function getChatSession(session_token: string) {
  const rows = await sql`
    SELECT * FROM chat_sessions
    WHERE session_token = ${session_token}
  `
  return rows[0] ?? null
}

export async function updateChatSession(session_token: string, data: {
  lead_id?: string | null
  status?: string
  current_step?: string
  metadata?: Record<string, unknown>
}) {
  const rows = await sql`
    UPDATE chat_sessions SET
      lead_id = COALESCE(${data.lead_id ?? null}, lead_id),
      status = COALESCE(${data.status ?? null}, status),
      current_step = COALESCE(${data.current_step ?? null}, current_step),
      metadata = COALESCE(${data.metadata ? JSON.stringify(data.metadata) : null}, metadata),
      completed_at = CASE WHEN ${data.status} = 'completed' THEN NOW() ELSE completed_at END
    WHERE session_token = ${session_token}
    RETURNING *
  `
  return rows[0]
}

// ─── CHAT MESSAGES ───────────────────────────────────────────────────────────

export async function addChatMessage(chat_session_id: string, data: {
  role: 'user' | 'assistant' | 'system'
  content: string
  message_type?: string
  metadata?: Record<string, unknown>
}) {
  const rows = await sql`
    INSERT INTO chat_messages (chat_session_id, role, content, message_type, metadata)
    VALUES (
      ${chat_session_id},
      ${data.role},
      ${data.content},
      ${data.message_type ?? 'text'},
      ${JSON.stringify(data.metadata ?? {})}
    )
    RETURNING *
  `
  return rows[0]
}

export async function getChatMessages(chat_session_id: string) {
  return sql`
    SELECT * FROM chat_messages
    WHERE chat_session_id = ${chat_session_id}
    ORDER BY created_at ASC
  `
}

export async function getChatMessagesByLeadId(lead_id: string) {
  return sql`
    SELECT cm.* FROM chat_messages cm
    JOIN chat_sessions cs ON cs.id = cm.chat_session_id
    WHERE cs.lead_id = ${lead_id}
    ORDER BY cm.created_at ASC
  `
}

export async function getChatSessionByLeadId(lead_id: string) {
  const rows = await sql`
    SELECT * FROM chat_sessions WHERE lead_id = ${lead_id}
  `
  return rows[0] ?? null
}

// ─── LEAD ATTACHMENTS ────────────────────────────────────────────────────────

export async function createAttachmentSession(tenant_id: string, chat_session_id: string) {
  const rows = await sql`
    INSERT INTO lead_attachments (tenant_id, chat_session_id)
    VALUES (${tenant_id}, ${chat_session_id})
    RETURNING *
  `
  return rows[0]
}

export async function getAttachmentSession(chat_session_id: string) {
  const rows = await sql`
    SELECT * FROM lead_attachments
    WHERE chat_session_id = ${chat_session_id}
  `
  return rows[0] ?? null
}

export async function addAttachment(data: {
  tenant_id: string
  lead_id?: string
  chat_session_id?: string
  file_url: string
  file_type?: string
  file_size?: number
  uploaded_by?: string
}) {
  const rows = await sql`
    INSERT INTO lead_attachments (tenant_id, lead_id, chat_session_id, file_url, file_type, file_size, uploaded_by)
    VALUES (
      ${data.tenant_id},
      ${data.lead_id ?? null},
      ${data.chat_session_id ?? null},
      ${data.file_url},
      ${data.file_type ?? 'image'},
      ${data.file_size ?? null},
      ${data.uploaded_by ?? 'user'}
    )
    RETURNING *
  `
  return rows[0]
}

export async function getLeadAttachments(lead_id: string) {
  return sql`
    SELECT * FROM lead_attachments
    WHERE lead_id = ${lead_id}
    ORDER BY created_at DESC
  `
}

// ─── LEGACY ALIASES (Backwards Compatibility) ──────────────────────────────────

export const createPhotoSession = createAttachmentSession
export const getPhotoSession = getAttachmentSession

export async function addPhotoToSession(chat_session_id: string, photo_url: string) {
  return addAttachment({
    tenant_id: process.env.TENANT_ID ?? 'demo-tenant',
    chat_session_id,
    file_url: photo_url,
    file_type: 'image',
  })
}

export async function completePhotoSession(chat_session_id: string) {
  // Legacy function - no longer needed but kept for compatibility
  return getAttachmentSession(chat_session_id)
}

// ─── WHATSAPP MESSAGES ───────────────────────────────────────────────────────

export async function logWhatsAppMessage(data: {
  tenant_id: string
  lead_id?: string
  direction: 'outbound' | 'inbound'
  recipient_phone: string
  message_text: string
  message_type?: string
  status?: string
  unipile_message_id?: string
}) {
  const rows = await sql`
    INSERT INTO whatsapp_messages (
      tenant_id, lead_id, direction, recipient_phone,
      message_text, message_type, status, unipile_message_id
    ) VALUES (
      ${data.tenant_id},
      ${data.lead_id ?? null},
      ${data.direction},
      ${data.recipient_phone},
      ${data.message_text},
      ${data.message_type ?? 'text'},
      ${data.status ?? 'sent'},
      ${data.unipile_message_id ?? null}
    )
    RETURNING *
  `
  return rows[0]
}

export async function getWhatsAppHistory(tenant_id: string, lead_id?: string) {
  if (lead_id) {
    return sql`
      SELECT * FROM whatsapp_messages
      WHERE tenant_id = ${tenant_id} AND lead_id = ${lead_id}
      ORDER BY created_at ASC
    `
  }
  return sql`
    SELECT * FROM whatsapp_messages
    WHERE tenant_id = ${tenant_id}
    ORDER BY created_at DESC
    LIMIT 100
  `
}
