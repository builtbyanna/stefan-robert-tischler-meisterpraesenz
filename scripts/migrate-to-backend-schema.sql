-- Migration zu Backend-kompatiblem Schema
-- Führt alle Tabellen-Umbenennungen und Struktur-Änderungen durch
-- WICHTIG: Backup vor Ausführung erstellen!

-- Step 1: Create new user_sessions table (renamed from sessions)
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id VARCHAR(100) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 2: Copy data from old sessions table if it exists
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sessions') THEN
    INSERT INTO user_sessions (id, user_id, tenant_id, token, expires_at, created_at)
    SELECT id, user_id, tenant_id, token, expires_at, created_at FROM sessions
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Step 3: Create new lead_attachments table (renamed from photo_sessions)
CREATE TABLE IF NOT EXISTS lead_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  chat_session_id VARCHAR(255),
  file_url VARCHAR(500) NOT NULL,
  file_type VARCHAR(50) DEFAULT 'image',
  file_size INT,
  uploaded_by VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 4: Migrate data from photo_sessions if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'photo_sessions') THEN
    INSERT INTO lead_attachments (tenant_id, chat_session_id, file_type, created_at)
    SELECT tenant_id, chat_session_id, 'image', created_at FROM photo_sessions
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Step 5: Create chat_sessions table (NEW)
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(100) NOT NULL,
  session_token VARCHAR(255) UNIQUE NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'active',
  current_step VARCHAR(100),
  metadata JSONB DEFAULT '{}',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 6: Create chat_messages table (NEW)
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  message_type VARCHAR(50) DEFAULT 'text',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 7: Create new indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_lead_attachments_chat ON lead_attachments(chat_session_id);
CREATE INDEX IF NOT EXISTS idx_lead_attachments_lead ON lead_attachments(lead_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_tenant ON chat_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_token ON chat_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(chat_session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC);

-- Step 8: Drop old tables (if migration successful)
-- UNCOMMENT after verifying migration worked:
-- DROP TABLE IF EXISTS sessions CASCADE;
-- DROP TABLE IF EXISTS photo_sessions CASCADE;

-- Step 9: Verify migration
SELECT 
  (SELECT COUNT(*) FROM user_sessions) AS user_sessions_count,
  (SELECT COUNT(*) FROM lead_attachments) AS lead_attachments_count,
  (SELECT COUNT(*) FROM chat_sessions) AS chat_sessions_count,
  (SELECT COUNT(*) FROM chat_messages) AS chat_messages_count;
