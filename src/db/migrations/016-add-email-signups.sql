-- Migration: email sign-ups for the free Kaur Care appointment checklist.
-- Additive only. Stores the email, where it came from and when consent was
-- given, so the founder can send occasional emails and honour unsubscribes.
-- Run once in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS email_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'checklist',
  consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ
);

-- Server-side access only (service role). No public policies.
ALTER TABLE email_signups ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_email_signups_created ON email_signups (created_at DESC);
