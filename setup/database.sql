-- Supabase Database Setup for Fatoules Wedding Website
-- Run this in Supabase SQL Editor

-- Create RSVPs table
CREATE TABLE IF NOT EXISTS rsvp_responses (
  id BIGSERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE rsvp_responses ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to insert (submit RSVP)
CREATE POLICY "Anyone can submit RSVP"
ON rsvp_responses
FOR INSERT
TO anon
WITH CHECK (true);

-- Policy: Allow anyone to read (view RSVPs)
-- Optional: Remove this if you want RSVPs to be private
CREATE POLICY "Anyone can view RSVPs"
ON rsvp_responses
FOR SELECT
TO anon
USING (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_rsvp_created_at 
ON rsvp_responses(created_at DESC);

-- Verify the table was created
SELECT * FROM rsvp_responses LIMIT 1;
