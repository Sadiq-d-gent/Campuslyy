
-- Fix the overly permissive insert policy on notifications
DROP POLICY "Anyone can insert notifications" ON public.notifications;

-- Only the trigger function (SECURITY DEFINER) inserts, so we restrict to authenticated + own user_id
CREATE POLICY "Users can receive notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() = user_id);
