/**
 * Phase 0 Payload-First Security Test Suite Specification for Peta Cerita Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads are rejected and legitimate operations succeed.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated session write',
    collectionPath: '/tourSessions/userA',
    operation: 'create',
    auth: null,
    payload: {
      userId: 'userA',
      routeId: 'cirebon-kota-udang',
      unlockedStopIds: [1],
      solvedStopIds: [],
      activeStopId: 1,
      studentMode: false,
      status: 'in_progress',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Cross-user identity spoofing on TourSession',
    collectionPath: '/tourSessions/userB',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userB',
      routeId: 'cirebon-kota-udang',
      unlockedStopIds: [1],
      solvedStopIds: [],
      activeStopId: 1,
      studentMode: false,
      status: 'in_progress',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'request.auth.uid == userId && isValidTourSession(incoming(), userId)',
  },
  {
    id: 3,
    name: 'Admin email spoofing with email_verified: false',
    collectionPath: '/trialFeedback',
    operation: 'list',
    auth: { uid: 'attacker', email: 'abiprayatujuh@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() enforces request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Shadow field injection on TourSession create',
    collectionPath: '/tourSessions/userA',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      routeId: 'cirebon-kota-udang',
      unlockedStopIds: [1],
      solvedStopIds: [],
      activeStopId: 1,
      studentMode: false,
      status: 'in_progress',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'data.keys().hasOnly([...]) rejects unknown shadow keys',
  },
  {
    id: 5,
    name: 'Shadow field injection on TrialFeedback create',
    collectionPath: '/trialFeedback/fb_001',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      visitorType: 'Pelajar / Mahasiswa',
      durationMinutes: 45,
      stopsCompleted: 5,
      satisfaction: 5,
      willingnessToPay: 'Rp20.000 per orang',
      confusingPart: 'Jelas semua',
      verifiedByStaff: true,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidTrialFeedback data.keys().hasOnly([...])',
  },
  {
    id: 6,
    name: 'Client timestamp forgery on TrialFeedback',
    collectionPath: '/trialFeedback/fb_002',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      visitorType: 'Pelajar / Mahasiswa',
      durationMinutes: 45,
      stopsCompleted: 5,
      satisfaction: 5,
      willingnessToPay: 'Rp20.000 per orang',
      confusingPart: 'Bagus',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time',
  },
  {
    id: 7,
    name: 'Immutable startedAt mutation on TourSession update',
    collectionPath: '/tourSessions/userA',
    operation: 'update',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      startedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().startedAt == existing().startedAt && affectedKeys().hasOnly(...)',
  },
  {
    id: 8,
    name: 'Terminal state violation after status == completed',
    collectionPath: '/tourSessions/userA',
    operation: 'update',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      status: 'in_progress',
      activeStopId: 1,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: "existing().status != 'completed'",
  },
  {
    id: 9,
    name: 'Value poisoning on activeStopId update (out of range / wrong type)',
    collectionPath: '/tourSessions/userA',
    operation: 'update',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      activeStopId: 99,
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidTourSession checks data.activeStopId is int && >= 1 && <= 5',
  },
  {
    id: 10,
    name: 'Array & string size exhaustion attack',
    collectionPath: '/trialFeedback/fb_003',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      visitorType: 'Pelajar / Mahasiswa',
      durationMinutes: 45,
      stopsCompleted: 5,
      satisfaction: 5,
      willingnessToPay: 'Rp20.000 per orang',
      confusingPart: 'x'.repeat(600),
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'data.confusingPart.size() <= 500',
  },
  {
    id: 11,
    name: 'Path variable ID poisoning',
    collectionPath: '/trialFeedback/bad$id!with*chars',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {},
    expected: 'PERMISSION_DENIED',
    enforcedByRule: "isValidId(feedbackId) enforces '^[a-zA-Z0-9_\\-]+$'",
  },
  {
    id: 12,
    name: 'Unauthorized cross-user list scraping on TrialFeedback',
    collectionPath: '/trialFeedback',
    operation: 'list',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list requires existing().userId == request.auth.uid || isBootstrappedAdmin()',
  },
];
