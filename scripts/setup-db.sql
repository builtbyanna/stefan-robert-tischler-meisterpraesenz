-- Meisterpräsenz Datenbank Schema
-- Erstellt alle notwendigen Tabellen für das Template

-- Users (Dashboard Login pro Tenant)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'admin', -- admin | staff (Premium: mehrere Nutzer)
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

-- Sessions (Auth) - RENAMED: sessions -> user_sessions
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id VARCHAR(100) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads (Alle Kundenanfragen)
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  -- Kontaktdaten
  name VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  -- Anfrage Details
  service VARCHAR(255),
  urgency VARCHAR(50), -- notfall | zeitnah | planbar
  message TEXT,
  -- Fotos (Vercel Blob URLs)
  photos JSONB DEFAULT '[]',
  -- Quelle
  source VARCHAR(50) DEFAULT 'chat', -- chat | contact_form
  page_url VARCHAR(500),
  -- Status & Bearbeitung
  status VARCHAR(50) DEFAULT 'new', -- new | contacted | offer_sent | won | lost
  notes TEXT,
  -- Einwilligungen
  whatsapp_consent BOOLEAN DEFAULT false,
  -- Benachrichtigungen
  whatsapp_notified BOOLEAN DEFAULT false,
  reminder_1_sent_at TIMESTAMPTZ,
  reminder_2_sent_at TIMESTAMPTZ,
  reminder_3_sent_at TIMESTAMPTZ,
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  contacted_at TIMESTAMPTZ,
  -- Qualifizierungs-Daten (Premium: erweiterter Funnel)
  funnel_data JSONB DEFAULT '{}'
);

-- Tenant Settings (Einstellungen pro Handwerker)
CREATE TABLE IF NOT EXISTS tenant_settings (
  tenant_id VARCHAR(100) PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  -- Benachrichtigungen
  notification_email VARCHAR(255),
  notification_whatsapp VARCHAR(50),
  -- Unipile / WhatsApp
  unipile_account_id VARCHAR(255),
  unipile_connected BOOLEAN DEFAULT false,
  -- Reminder-Konfiguration
  reminder_1_hours INT DEFAULT 2,
  reminder_2_hours INT DEFAULT 6,
  reminder_3_hours INT DEFAULT 24,
  -- Paket
  package VARCHAR(50) DEFAULT 'starter', -- starter | pro | premium
  -- WhatsApp an Kunden Limit (pro = 50/Monat, premium = unbegrenzt)
  whatsapp_customer_count INT DEFAULT 0,
  whatsapp_customer_reset_at TIMESTAMPTZ DEFAULT NOW(),
  -- Sprache
  language VARCHAR(10) DEFAULT 'de',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- WhatsApp Messages (Verlauf)
CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  direction VARCHAR(10) NOT NULL, -- outbound | inbound
  recipient_phone VARCHAR(50),
  message_text TEXT NOT NULL,
  message_type VARCHAR(50) DEFAULT 'text', -- text | notification | reminder
  status VARCHAR(50) DEFAULT 'sent', -- sent | delivered | failed
  unipile_message_id VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lead Attachments (Photo Upload) - RENAMED: photo_sessions -> lead_attachments
CREATE TABLE IF NOT EXISTS lead_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  chat_session_id VARCHAR(255),
  file_url VARCHAR(500) NOT NULL,
  file_type VARCHAR(50) DEFAULT 'image',
  file_size INT,
  uploaded_by VARCHAR(50), -- 'user' | 'mobile'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Sessions (Persistent Chat History)
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  session_token VARCHAR(255) UNIQUE NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'active', -- active | completed | abandoned
  current_step VARCHAR(100),
  metadata JSONB DEFAULT '{}',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Messages (Message History per Session)
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- 'user' | 'assistant' | 'system'
  content TEXT NOT NULL,
  message_type VARCHAR(50) DEFAULT 'text', -- 'text' | 'image' | 'file'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes für Performance
CREATE INDEX IF NOT EXISTS idx_leads_tenant_id ON leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_urgency ON leads(tenant_id, urgency);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_lead ON whatsapp_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_attachments_chat ON lead_attachments(chat_session_id);
CREATE INDEX IF NOT EXISTS idx_lead_attachments_lead ON lead_attachments(lead_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_tenant ON chat_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_token ON chat_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(chat_session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC);

-- Updated_at Trigger für leads
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER tenant_settings_updated_at
  BEFORE UPDATE ON tenant_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
