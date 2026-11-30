# CommitFit MVP

CommitFit is a mobile accountability app where users commit to a gym schedule and automatically pay a penalty for missed sessions.

## 1) Full feature list

- **Auth + onboarding:** email/social sign-up, login, profile setup, motivational onboarding.
- **Identity verification:** optional KYC via Stripe Identity/Persona before high penalty tiers.
- **Payment setup:** connect Stripe customer + payment method, weekly pre-authorization hold.
- **Commitment contract setup:** select gym, days/times, penalty amount, verification modes, beneficiary split.
- **Verification:** GPS geofence (primary) + selfie/location metadata (secondary), optional QR/beacon/NFC.
- **Attendance + penalties:** attend within window = no charge + streak increment; miss session = automatic debit.
- **Disputes/refunds:** in-app dispute flow, admin review, Stripe refund.
- **Behavioral loops:** streaks, accountability partners, challenge modes, weekly schedule lock.
- **Notifications:** reminders, end-of-window warning, missed-session notice, charge confirmation, milestones.
- **Analytics dashboard:** attendance %, penalties paid, money saved, current and longest streak, compliance score.
- **Admin console:** users, fraud events, disputes, payouts, revenue/share visibility.

## 2) UX flow (mobile)

1. **Sign up/Login** → create account or OAuth.
2. **Identity** → verify identity (required for penalties above threshold).
3. **Payment** → create Stripe customer + attach payment method.
4. **Commitment setup**
   - select gym and timezone
   - pick recurring days and check-in windows
   - set penalty per missed session
   - choose split destination (charity/gym/pool)
   - weekly lock confirmation
5. **Home dashboard** → streaks, attendance, money saved, next session CTA.
6. **Check-in screen** at session time
   - auto GPS validation
   - selfie capture with metadata
   - optional QR/NFC/beacon verification
7. **Outcome**
   - success: streak + no charge
   - missed: penalty auto-debit + notification + dispute option

## 3) API surface (Express)

- `POST /v1/auth/login`
- `POST /v1/auth/identity/verify`
- `POST /v1/commitments`
- `POST /v1/checkins`
- `POST /v1/payments/methods`
- `POST /v1/payments/preauthorize`
- `POST /v1/payments/refund`
- `GET /v1/metrics/dashboard`
- `GET /v1/admin/overview`

Reference implementation scaffold is under `backend/src`.

## 4) Data model

See SQL schema in `docs/schema.sql`.

Core entities: `users`, `gyms`, `commitments`, `commitment_schedule`, `sessions`, `payment_holds`, `penalties`, `fraud_events`, plus `user_metrics` view.

## 5) UI wireframe structure

- **OnboardingScreen**: value prop + discipline messaging + CTA.
- **AuthScreen**: login/sign-up.
- **IdentityScreen**: verification status and start flow.
- **PaymentSetupScreen**: card add + hold disclosure.
- **CommitmentSetupScreen**: schedule builder + penalty slider + lock terms.
- **CalendarScreen**: week/month sessions and statuses.
- **CheckInScreen**: geofence status, selfie capture, fallback QR/NFC.
- **DashboardScreen**: streak cards, attendance meter, compliance score, money saved.
- **WalletHistoryScreen**: penalties, refunds, split allocations.
- **SettingsScreen**: privacy controls, notification settings, partner invites.

## 6) Payment logic pseudocode

```text
weekly_job_generate_sessions():
  for each active commitment:
    create sessions for next 7 days
    totalExposure = sum(session.penalty_cents)
    preAuthorizeWeeklyExposure(user, totalExposure)

session_close_job():
  for each session ending in last 5 min where status='scheduled':
    mark session='missed'
    chargeMissedSession(user, session.penalty_cents)
    splitFunds(appSharePct, destinationSharePct)
    sendPush('Missed session. Penalty charged.')

dispute_resolution_job(penaltyId, approved):
  if approved:
    refundPenalty(penaltyId)
    update penalty status='refunded'
```

## 7) Geofence + check-in logic

```text
checkInAttempt(user, session, location, selfie, mode):
  assert now within [session.start - graceBefore, session.end + graceAfter]
  distance = haversine(location, gym.location)
  geofencePassed = distance <= gym.geofenceRadius

  secondaryPassed =
    selfie has fresh timestamp/location metadata OR
    valid gym QR token OR
    valid beacon/nfc handshake

  if geofencePassed AND secondaryPassed:
    mark session attended
    increase streak
    sendPush('Check-in verified. Keep your streak alive!')
  else:
    log fraud_event
    deny check-in
```

## 8) Missed session debit logic

```text
onSessionWindowEnd(session):
  if session.status != 'attended':
    session.status = 'missed'
    penalty = create penalty record
    stripe.charge(defaultPaymentMethod, amount=penalty)
    ledger.allocate(penalty, app_pct, destination_pct)
    notify user (missed + charged + dispute link)
```

## 9) Security and trust

- Stripe handles PCI payment data.
- JWT auth + role checks + route-level rate limiting.
- Encrypted transport via HTTPS only.
- Location privacy controls: retain only verification snapshot, auto-delete raw GPS trails.
- Fraud defense: impossible travel checks, rooted device heuristics, repeated spoof detection.
- Identity verification gate for high-risk cohorts.

## 10) Admin dashboard requirements

- **Operations KPIs:** DAU, active commitments, attendance, charge volume, refunds.
- **Risk/Fraud:** suspicious check-ins, spoofing attempts, failed verification heatmap.
- **Disputes queue:** approve/deny with SLA timer.
- **Finance:** app revenue split, destination payouts (charity/gym/pool), hold utilization.
- **Support tools:** user timeline, manual override, lock/unlock account.

## 11) Suggested roadmap

1. Gym partnerships with native QR/beacon hardware.
2. Corporate wellness plans with manager dashboards.
3. Insurance incentive integrations for verified attendance.
4. Group penalty pools and team challenges.
5. AI workout proof (exercise detection + effort scoring).
6. Dynamic penalties using behavioral risk scoring.

