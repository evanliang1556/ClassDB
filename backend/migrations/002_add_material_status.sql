-- ClassDB Phase 2 — Migration: Add status column to materials
-- Run this in the Supabase SQL Editor

-- Add approval status to materials (pending by default)
ALTER TABLE materials 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'pending' 
CHECK (status IN ('pending', 'approved', 'rejected'));

-- Index for fast filtering by status
CREATE INDEX IF NOT EXISTS idx_materials_status ON materials(status);

-- Update existing materials to 'approved' (so the test upload shows up)
UPDATE materials SET status = 'approved' WHERE status = 'pending';
