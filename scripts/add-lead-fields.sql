-- Migration: Erweitert leads Tabelle mit zusätzlichen Feldern für bessere Anfrageverarbeitung

-- Adresse und Standort
ALTER TABLE leads ADD COLUMN IF NOT EXISTS address VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS city VARCHAR(100);

-- Erweiterte Anfrage-Details
ALTER TABLE leads ADD COLUMN IF NOT EXISTS problem_description TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS desired_date DATE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS desired_time_slot VARCHAR(50); -- morgens | nachmittags | abends | flexibel
ALTER TABLE leads ADD COLUMN IF NOT EXISTS property_type VARCHAR(50); -- wohnung | haus | gewerbe | sonstige

-- WhatsApp spezifisch (wenn WhatsApp als Kontaktweg gewählt)
ALTER TABLE leads ADD COLUMN IF NOT EXISTS whatsapp_number VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS preferred_contact_method VARCHAR(50); -- phone | whatsapp | email

-- Tracking
ALTER TABLE leads ADD COLUMN IF NOT EXISTS device_type VARCHAR(50); -- mobile | desktop | tablet
ALTER TABLE leads ADD COLUMN IF NOT EXISTS chat_session_id UUID;

-- Index für Chat-Session Verknüpfung
CREATE INDEX IF NOT EXISTS idx_leads_chat_session ON leads(chat_session_id);
