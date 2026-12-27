# Security Specification — Nineveh Smart Afforestation Map

## 1. Data Invariants
1. **Default Deny:** Every path not explicitly matched is denied (`allow read, write: if false`).
2. **PII Isolation:** User emails exist strictly inside `/users/{userId}` and are readable only by `owner == request.auth.uid` or verified admin. `/citizen_reports/{reportId}` contains zero email/phone PII.
3. **Identity Integrity:** `UserProfile.uid` and `CitizenReport.ownerId` must strictly equal `request.auth.uid` on create and remain immutable on update.
4. **Verified Auth Gate:** All write operations require `request.auth != null && request.auth.token.email_verified == true`.
5. **No Self-Assigned Admin or Status Bypass:** Clients cannot write to `/admins/{adminUid}` and cannot create a `CitizenReport` with `status != 'pending'`.
6. **Temporal Integrity:** `createdAt` and `updatedAt` must equal `request.time` on create; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
7. **Geographic & Payload Bounds:** All strings enforce `min/max` lengths matching `firebase-blueprint.json`. Coordinates must sit within Iraq bounds (`lat` in `[29.0, 38.0]`, `lng` in `[38.5, 49.0]`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/citizen_reports/rep-1` -> DENIED
2. Authenticated write with `email_verified: false` -> DENIED
3. Identity spoofing (`ownerId: "other-uid"` on create) -> DENIED
4. Shadow field injection (`isVerified: true` on `citizen_reports` or `role: "admin"` on `users`) -> DENIED
5. Status shortcutting (`status: "approved"` on create by regular user) -> DENIED
6. Status tampering (owner updating `status` from `pending` to `approved`) -> DENIED
7. Terminal state mutation (owner editing a report after `status == "approved"` or `"rejected"`) -> DENIED
8. Cross-user PII read (`GET /users/other-uid` by non-owner) -> DENIED
9. Blanket list scraping (`LIST /citizen_reports` without `status == 'approved'` or `ownerId == uid`) -> DENIED
10. ID poisoning (`reportId` of length 200 or containing invalid characters) -> DENIED
11. Timestamp forgery (`createdAt` set to client past date instead of `request.time`) -> DENIED
12. Value poisoning (oversized 5KB `description` or out-of-Iraq coordinates `lat: 0, lng: 0`) -> DENIED
