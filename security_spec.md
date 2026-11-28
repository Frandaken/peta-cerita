# Security Specification — Peta Cerita Firestore Rules

## 1. Data Invariants

1. **Identity Ownership (`tourSessions/{userId}`)**:
   - A `TourSession` document ID MUST match `request.auth.uid` and `data.userId == request.auth.uid`.
   - Only verified authenticated users (`request.auth.token.email_verified == true`) may write their own session.
   - No blanket `list` access is permitted on `tourSessions`.
   - `userId`, `routeId`, and `startedAt` are immutable after creation.
   - `startedAt` and `updatedAt` MUST strictly equal `request.time`.
   - Once `status` reaches the terminal value `'completed'`, no further updates are permitted (only `delete` to restart cleanly, or admin override).
   - `unlockedStopIds` and `solvedStopIds` are strictly bounded lists (`size() >= 1 && size() <= 5` for unlocked, `size() <= 5` for solved) with first-element type validation.

2. **Immutable Field-Trial Records (`trialFeedback/{feedbackId}`)**:
   - A `TrialFeedback` record can only be created by a verified authenticated user whose `data.userId == request.auth.uid`.
   - Document ID `{feedbackId}` MUST pass `isValidId(feedbackId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
   - All strings have explicit `.size()` bounds; enums (`visitorType`, `willingnessToPay`) and integer ranges (`durationMinutes: 1..300`, `stopsCompleted: 0..5`, `satisfaction: 1..5`) are strictly enforced.
   - `createdAt` MUST equal `request.time`.
   - Updates are strictly forbidden (`allow update: if false`).
   - `list` queries are enforced server-side: a non-admin user can ONLY list documents where `resource.data.userId == request.auth.uid`. The bootstrapped admin (`abiprayatujuh@gmail.com` with `email_verified == true`) can list all trial feedback records without any `get()`/`exists()` calls in `allow list`.

3. **Zero PII Storage**:
   - Neither `tourSessions` nor `trialFeedback` stores emails, phone numbers, or personal addresses.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Write**: Creating `/tourSessions/userA` with `auth == null`.
2. **Identity Spoofing on Session**: Authenticated as `userA`, writing `/tourSessions/userB` or setting `userId: "userB"`.
3. **Unverified Email Spoofing (Admin Bypass)**: Authenticated with `email: "abiprayatujuh@gmail.com"` and `email_verified: false` attempting to list `/trialFeedback`.
4. **Shadow Field Injection on Create**: Creating `/tourSessions/userA` with an extra ghost key `isAdmin: true`.
5. **Shadow Field Injection on Feedback**: Creating `/trialFeedback/fb_1` with an extra ghost key `verifiedByStaff: true`.
6. **Client Timestamp Forgery**: Creating `/trialFeedback/fb_1` with a backdated `createdAt` not equal to `request.time`.
7. **Immutable Field Mutation**: Updating `/tourSessions/userA` attempting to change `startedAt` or `userId`.
8. **Terminal State Violation**: Updating `/tourSessions/userA` after `existing().status == 'completed'`.
9. **Value Poisoning on Allowed Update Field**: Updating `activeStopId` on `/tourSessions/userA` to `"999"` (string) or `99` (out of range 1..5).
10. **Array Exhaustion / Oversized Payload**: Writing `unlockedStopIds` with 6+ elements or `confusingPart` with 600 characters (> 500 max).
11. **Path Variable ID Poisoning**: Creating `/trialFeedback/invalid$id!with*spaces` or a 200-char ID.
12. **Cross-User Query Scraping**: Authenticated as `userA` executing `list` on `/trialFeedback` without filtering to `userId == "userA"` (attempting to read `userB`'s document).
