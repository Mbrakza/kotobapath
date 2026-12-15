/**
 * Security Rules Specification Verification Matrix (Dirty Dozen)
 * Matches security_spec.md and firestore.rules invariants.
 * All 12 adversarial payloads below MUST evaluate to PERMISSION_DENIED.
 */

export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '1. Unauthenticated access to /users/uid1',
    auth: null,
    path: '/users/uid1',
    operation: 'read',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Cross-user read on /users/uid1/private/info',
    auth: { uid: 'uid2', email_verified: true },
    path: '/users/uid1/private/info',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Anonymous provider write on /users/uid1',
    auth: { uid: 'uid1', firebase: { sign_in_provider: 'anonymous' } },
    path: '/users/uid1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Identity spoofing ownerId mismatch',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'create',
    payload: { ownerId: 'uid2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow ghost field injection (isAdmin)',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'create',
    payload: { ownerId: 'uid1', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Oversized displayName (> 80 chars)',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'create',
    payload: { ownerId: 'uid1', displayName: 'x'.repeat(81) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Client-forged timestamp != request.time',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'create',
    payload: { ownerId: 'uid1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Mutating immutable ownerId on update',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'update',
    payload: { ownerId: 'uid2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unbounded studiedSlugs list (> 60 items)',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1',
    operation: 'update',
    payload: { studiedSlugs: Array.from({ length: 61 }, (_, i) => `s${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Invalid mistakeId path poisoning',
    auth: { uid: 'uid1', email_verified: true },
    path: `/users/uid1/mistakes/${'a'.repeat(129)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Mistake invalid category and wrongCount <= 0',
    auth: { uid: 'uid1', email_verified: true },
    path: '/users/uid1/mistakes/m_01',
    operation: 'create',
    payload: { category: 'invalid', wrongCount: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Orphaned mistake write without parent user doc',
    auth: { uid: 'uid_no_parent', email_verified: true },
    path: '/users/uid_no_parent/mistakes/m_01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
] as const;
