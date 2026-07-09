/*
# Notifications Table

1. New Tables
- `notifications`: Stores notifications for users
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles, not null)
  - `title` (text, not null)
  - `message` (text, not null)
  - `type` (text, not null - 'request_approved', 'request_rejected', 'new_request')
  - `read` (boolean, default false)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on notifications
- Users can only read and update their own notifications

3. Important Notes
- Notifications are created when:
  - Admin approves/rejects a request (employee notified)
  - Employee submits a new request (all admins notified)
*/

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL CHECK (type IN ('request_approved', 'request_rejected', 'new_request')),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_read_own_notifications" ON notifications;
CREATE POLICY "users_read_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users_update_own_notifications" ON notifications;
CREATE POLICY "users_update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Allow admins to insert notifications for employees (approve/reject)
-- Allow employees to insert notifications for admins (new request)
DROP POLICY IF EXISTS "insert_notifications" ON notifications;
CREATE POLICY "insert_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);