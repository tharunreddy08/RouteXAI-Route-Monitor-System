/*
  # Create route status logs table

  1. New Tables
    - `route_status_logs`
      - `id` (uuid, primary key)
      - `status` (text) - Either 'CLEAR' or 'BLOCKED'
      - `distance` (integer) - Distance reading from sensor in cm
      - `timestamp` (timestamptz) - When the status was recorded
      - `created_at` (timestamptz) - Record creation time

  2. Security
    - Enable RLS on `route_status_logs` table
    - Add policy for public read access (monitoring dashboard)
    - This is a logging table for monitoring purposes

  3. Indexes
    - Index on timestamp for efficient querying of recent logs
*/

CREATE TABLE IF NOT EXISTS route_status_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL CHECK (status IN ('CLEAR', 'BLOCKED')),
  distance integer DEFAULT 0,
  timestamp timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE route_status_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read route status logs"
  ON route_status_logs
  FOR SELECT
  USING (true);

CREATE INDEX IF NOT EXISTS idx_route_status_logs_timestamp 
  ON route_status_logs(timestamp DESC);
