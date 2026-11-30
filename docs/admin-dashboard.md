# CommitFit Admin Dashboard (MVP)

## Views

1. **Overview**
   - Total users
   - Active commitments
   - Weekly attendance rate
   - Monthly penalty volume

2. **Disputes**
   - List pending disputes
   - SLA timer
   - Evidence panel (GPS path, selfie metadata, QR logs)
   - Approve/deny action with audit trail

3. **Fraud Monitor**
   - Repeated spoof attempts
   - Impossible travel detections
   - Emulator/root signals
   - Session verification failures by gym

4. **Finance + Payouts**
   - App revenue share
   - Gym/charity/accountability pool liabilities
   - Hold utilization and release status

## Admin endpoints (proposed)

- `GET /v1/admin/overview`
- `GET /v1/admin/disputes`
- `POST /v1/admin/disputes/:id/approve`
- `POST /v1/admin/disputes/:id/deny`
- `GET /v1/admin/fraud-events`
- `GET /v1/admin/payouts`
