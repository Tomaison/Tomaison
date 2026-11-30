CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'member',
  identity_status TEXT NOT NULL DEFAULT 'unverified',
  stripe_customer_id TEXT,
  default_payment_method_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE gyms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  geofence_radius_meters INT NOT NULL DEFAULT 150,
  qr_secret TEXT,
  beacon_uuid TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE commitments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  gym_id UUID NOT NULL REFERENCES gyms(id),
  timezone TEXT NOT NULL,
  penalty_cents INT NOT NULL,
  verification_modes TEXT[] NOT NULL,
  weekly_lock BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL,
  starts_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE commitment_schedule (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  commitment_id UUID NOT NULL REFERENCES commitments(id) ON DELETE CASCADE,
  weekday SMALLINT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL
);

CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  commitment_id UUID NOT NULL REFERENCES commitments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  gym_id UUID NOT NULL REFERENCES gyms(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  checkin_at TIMESTAMPTZ,
  verification_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE payment_holds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  amount_cents INT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE penalties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  session_id UUID NOT NULL REFERENCES sessions(id),
  amount_cents INT NOT NULL,
  app_share_cents INT,
  destination_share_cents INT,
  destination_type TEXT,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL,
  dispute_reason TEXT,
  refunded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE fraud_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  session_id UUID REFERENCES sessions(id),
  reason TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE VIEW user_metrics AS
SELECT
  u.id AS user_id,
  COALESCE(ROUND(100.0 * AVG(CASE WHEN s.status = 'attended' THEN 1 ELSE 0 END), 1), 0) AS attendance_rate,
  COALESCE(SUM(CASE WHEN p.status = 'charged' THEN p.amount_cents ELSE 0 END), 0) AS total_penalties_paid_cents,
  COALESCE(SUM(CASE WHEN s.status = 'attended' THEN c.penalty_cents ELSE 0 END), 0) AS money_saved_cents,
  COALESCE(MAX(streak_days), 0) AS longest_streak,
  COALESCE(MAX(CASE WHEN current_flag THEN streak_days ELSE 0 END), 0) AS current_streak,
  LEAST(100, GREATEST(0, ROUND((COALESCE(AVG(CASE WHEN s.status = 'attended' THEN 1 ELSE 0 END), 0) * 0.8 +
      CASE WHEN COALESCE(MAX(streak_days), 0) >= 4 THEN 0.2 ELSE 0 END) * 100, 0))) AS compliance_score
FROM users u
LEFT JOIN sessions s ON s.user_id = u.id
LEFT JOIN commitments c ON c.user_id = u.id
LEFT JOIN penalties p ON p.user_id = u.id
LEFT JOIN LATERAL (
  SELECT 7 AS streak_days, true AS current_flag
) streak ON true
GROUP BY u.id;
