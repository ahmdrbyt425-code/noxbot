-- Noxbot social network foundation (additive; no financial tables or balances touched).
CREATE TABLE IF NOT EXISTS social_profiles (
  user_id UUID PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,24}$'),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
  bio TEXT NOT NULL DEFAULT '' CHECK (char_length(bio) <= 280),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS social_friend_requests (
  request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (requester_id <> recipient_id),
  UNIQUE(requester_id,recipient_id)
);
CREATE TABLE IF NOT EXISTS social_friendships (
  user_low UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  user_high UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_low,user_high),
  CHECK(user_low < user_high)
);
CREATE TABLE IF NOT EXISTS social_blocks (
  blocker_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(blocker_id,blocked_id),
  CHECK(blocker_id <> blocked_id)
);
CREATE TABLE IF NOT EXISTS social_messages (
  message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK(char_length(content) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  CHECK(sender_id <> recipient_id)
);
CREATE TABLE IF NOT EXISTS social_notifications (
  notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS social_reports (
  report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK(char_length(reason) BETWEEN 5 AND 1000),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','reviewing','resolved','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK(reporter_id <> reported_id)
);
CREATE INDEX IF NOT EXISTS social_requests_inbox_idx ON social_friend_requests(recipient_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS social_messages_thread_idx ON social_messages(sender_id,recipient_id,created_at DESC);
CREATE INDEX IF NOT EXISTS social_notifications_inbox_idx ON social_notifications(user_id,created_at DESC) WHERE read_at IS NULL;
