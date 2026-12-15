# KotobaPath Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. Every document in `/users/{userId}`, `/users/{userId}/private/{docId}`, and `/users/{userId}/mistakes/{mistakeId}` can ONLY be read or written by the authenticated user whose `request.auth.uid == userId` AND whose email is verified (`request.auth.token.email_verified == true`).
2. `ownerId` inside every created document MUST equal `request.auth.uid` and is immutable on update.
3. `createdAt` is immutable and MUST equal `request.time` on creation; `updatedAt` MUST equal `request.time` on creation and update.
4. PII (`email`) is strictly isolated in `/users/{userId}/private/info` and never stored on `/users/{userId}`.
5. Path IDs (`userId`, `docId`, `mistakeId`) MUST match `^[a-zA-Z0-9_\-]+$` (note: `mistakeId` uses URL/Firestore-safe sanitized IDs) and be <= 128 chars.
6. All strings have explicit `.size()` bounds; all arrays (`studiedSlugs`, `masteredKanaIds`) have explicit `.size()` bounds (`<= 60` and `<= 250`) and first-element type validation when non-empty.
7. Subcollection `mistakes` and `private` verify ownership against `userId == request.auth.uid` and validate the parent user document exists (`exists(/databases/$(database)/documents/users/$(userId))`).

## 2. "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/uid1`.
2. Authenticated user `uid2` reading `/users/uid1` or `/users/uid1/private/info`.
3. Unverified email user (`email_verified: false`) writing `/users/uid1`.
4. Identity spoofing: `uid1` creating `/users/uid1` with `ownerId: "uid2"`.
5. Shadow field injection ("Ghost Field"): `uid1` creating `/users/uid1` with extra `isAdmin: true` or `role: "admin"`.
6. Oversized `displayName` (> 80 chars) on `/users/uid1`.
7. Client-forged timestamp (`createdAt` or `updatedAt` != `request.time`).
8. Mutating immutable `ownerId` or `createdAt` on update of `/users/uid1`.
9. Unbounded `studiedSlugs` array (> 60 elements) or non-string first item `[123]`.
10. Oversized `mistakeId` (> 128 chars) or invalid characters (`../bad`) in path ID.
11. Mistake record with invalid category `"hacking"` or negative `wrongCount: 0`.
12. Orphaned mistake write where `/users/uid1` does not exist yet or `explanation.size() > 600`.
