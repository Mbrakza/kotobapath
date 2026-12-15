import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  GuestAccountState,
  MistakeItem,
  ProgressStats,
  UserPathConfig,
} from '../../types/curriculum';
import { createDefaultState, upsertMistake } from '../storage/guestStorage';
import { db, handleFirestoreError, OperationType } from './client';

export function toSafeMistakeDocId(mistakeId: string): string {
  const bytes = new TextEncoder().encode(mistakeId);
  let hex = 'm_';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return hex.slice(0, 128);
}

export function fromSafeMistakeDocId(docId: string): string {
  if (!docId.startsWith('m_')) return docId;
  const hex = docId.slice(2);
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return docId;
  }
  try {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return docId;
  }
}

function sanitizeString(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const trimmed = (value ?? fallback).trim();
  if (!trimmed) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

function sanitizePathConfig(cfg: UserPathConfig): UserPathConfig {
  const validStart = ['zero', 'hiragana_done', 'kana_done'].includes(cfg.startingPoint)
    ? cfg.startingPoint
    : 'zero';
  const validFocus = ['n5', 'n4', 'free'].includes(cfg.targetFocus)
    ? cfg.targetFocus
    : 'n5';
  return {
    onboardingCompleted: Boolean(cfg.onboardingCompleted),
    startingPoint: validStart,
    targetFocus: validFocus,
    showHints: Boolean(cfg.showHints),
    autoPlayAudio: Boolean(cfg.autoPlayAudio),
    recommendedSlug: sanitizeString(cfg.recommendedSlug, 40, 'hiragana'),
  };
}

function sanitizeSlugArray(slugs: string[], maxItems: number): string[] {
  const unique = Array.from(new Set(slugs.map((s) => sanitizeString(s, 40)).filter(Boolean)));
  return unique.slice(0, maxItems);
}

function sanitizeDrilledMap(map: ProgressStats['drilledSlugs']): ProgressStats['drilledSlugs'] {
  const entries = Object.entries(map).slice(0, 60);
  const cleaned: ProgressStats['drilledSlugs'] = {};
  for (const [k, v] of entries) {
    const safeKey = sanitizeString(k, 40);
    if (!safeKey || !v) continue;
    cleaned[safeKey] = {
      attempts: Math.max(0, Math.floor(v.attempts || 0)),
      correct: Math.max(0, Math.floor(v.correct || 0)),
      lastDrilledAt: sanitizeString(v.lastDrilledAt, 40, new Date().toISOString()),
    };
  }
  return cleaned;
}

function sanitizeMistakePayload(uid: string, m: MistakeItem) {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    slug: sanitizeString(m.slug, 40, 'general'),
    category: ['kana', 'vocab', 'grammar', 'conjugation'].includes(m.category)
      ? m.category
      : 'kana',
    prompt: sanitizeString(m.prompt, 300, '?'),
    correctAnswer: sanitizeString(m.correctAnswer, 200, '?'),
    explanation: sanitizeString(m.explanation, 600, ''),
    wrongCount: Math.max(1, Math.min(100000, Math.floor(m.wrongCount || 1))),
    lastMissedAt: sanitizeString(m.lastMissedAt, 40, new Date().toISOString()),
  };
  if (m.promptSub) payload.promptSub = sanitizeString(m.promptSub, 120);
  if (m.romaji) payload.romaji = sanitizeString(m.romaji, 200);
  if (m.audioText) payload.audioText = sanitizeString(m.audioText, 200);
  return payload;
}

export async function loadAndMergeCloudAccount(
  user: User,
  localGuest: GuestAccountState
): Promise<GuestAccountState> {
  const uid = user.uid;
  const userDocPath = `users/${uid}`;
  const privateDocPath = `users/${uid}/private/info`;
  const mistakesColPath = `users/${uid}/mistakes`;

  const displayName = sanitizeString(user.displayName || user.email?.split('@')[0], 80, 'Pembelajar KotobaPath');
  const email = sanitizeString(user.email, 160);

  let existingCloudData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      existingCloudData = snap.data();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userDocPath);
  }

  let cloudMistakes: MistakeItem[] = [];
  if (existingCloudData) {
    try {
      const qSnap = await getDocs(collection(db, 'users', uid, 'mistakes'));
      // Bounded client transform
      cloudMistakes = qSnap.docs.slice(0, 100).map((d) => {
        const data = d.data();
        return {
          id: fromSafeMistakeDocId(d.id),
          slug: String(data.slug || ''),
          category: (data.category as MistakeItem['category']) || 'kana',
          prompt: String(data.prompt || ''),
          promptSub: data.promptSub ? String(data.promptSub) : undefined,
          correctAnswer: String(data.correctAnswer || ''),
          romaji: data.romaji ? String(data.romaji) : undefined,
          explanation: String(data.explanation || ''),
          audioText: data.audioText ? String(data.audioText) : undefined,
          wrongCount: Number(data.wrongCount || 1),
          lastMissedAt: String(data.lastMissedAt || new Date().toISOString()),
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, mistakesColPath);
    }
  }

  // Merge cloud + local guest progress cleanly (only merge guest progress if localGuest wasn't already another auth session)
  const shouldMergeLocalGuest = localGuest.mode === 'guest';
  const baseDefaults = createDefaultState();

  const cloudPathConfig = existingCloudData?.pathConfig as UserPathConfig | undefined;
  const mergedPathConfig = sanitizePathConfig(
    cloudPathConfig && (cloudPathConfig.onboardingCompleted || !shouldMergeLocalGuest)
      ? cloudPathConfig
      : localGuest.pathConfig
  );

  const cloudStudied = Array.isArray(existingCloudData?.studiedSlugs)
    ? (existingCloudData.studiedSlugs as string[])
    : [];
  const mergedStudied = sanitizeSlugArray(
    shouldMergeLocalGuest ? [...cloudStudied, ...localGuest.progress.studiedSlugs] : cloudStudied,
    60
  );

  const cloudDrilled = (existingCloudData?.drilledSlugs as ProgressStats['drilledSlugs']) || {};
  const mergedDrilled: ProgressStats['drilledSlugs'] = { ...cloudDrilled };
  if (shouldMergeLocalGuest) {
    for (const [slug, stat] of Object.entries(localGuest.progress.drilledSlugs)) {
      const prev = mergedDrilled[slug];
      if (!prev) {
        mergedDrilled[slug] = stat;
      } else {
        mergedDrilled[slug] = {
          attempts: Math.max(prev.attempts, stat.attempts),
          correct: Math.max(prev.correct, stat.correct),
          lastDrilledAt:
            stat.lastDrilledAt > prev.lastDrilledAt ? stat.lastDrilledAt : prev.lastDrilledAt,
        };
      }
    }
  }
  const cleanDrilled = sanitizeDrilledMap(mergedDrilled);

  const cloudMastered = Array.isArray(existingCloudData?.masteredKanaIds)
    ? (existingCloudData.masteredKanaIds as string[])
    : [];
  const mergedMastered = sanitizeSlugArray(
    shouldMergeLocalGuest
      ? [...cloudMastered, ...localGuest.progress.masteredKanaIds]
      : cloudMastered,
    250
  );

  // Merge mistakes (map doc IDs cleanly)
  let mergedMistakes: MistakeItem[] = [...cloudMistakes];
  const localMistakesToCreate: { docId: string; item: MistakeItem }[] = [];
  if (shouldMergeLocalGuest && localGuest.mistakes.length > 0) {
    for (const lm of localGuest.mistakes.slice(0, 50)) {
      const safeId = toSafeMistakeDocId(lm.id);
      const existsInCloud = mergedMistakes.some((cm) => cm.id === lm.id || cm.id === safeId);
      if (!existsInCloud) {
        mergedMistakes = upsertMistake(mergedMistakes, lm);
        localMistakesToCreate.push({ docId: safeId, item: lm });
      }
    }
  }

  // Create or update /users/{uid} FIRST (Master Gate requires parent exists before subcollections!)
  if (!existingCloudData) {
    try {
      await setDoc(doc(db, 'users', uid), {
        ownerId: uid,
        displayName,
        pathConfig: mergedPathConfig,
        studiedSlugs: mergedStudied,
        drilledSlugs: cleanDrilled,
        masteredKanaIds: mergedMastered,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userDocPath);
    }
  } else if (shouldMergeLocalGuest && (localGuest.progress.studiedSlugs.length > 0 || Object.keys(localGuest.progress.drilledSlugs).length > 0 || localGuest.pathConfig.onboardingCompleted)) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName,
        pathConfig: mergedPathConfig,
        studiedSlugs: mergedStudied,
        drilledSlugs: cleanDrilled,
        masteredKanaIds: mergedMastered,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userDocPath);
    }
  }

  // Write isolated PII doc (/users/{uid}/private/info)
  if (email) {
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (!privSnap.exists()) {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          ownerId: uid,
          email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (privSnap.data()?.email !== email) {
        await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
          email,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privateDocPath);
    }
  }

  // Write merged local guest mistakes into Firestore subcollection
  if (localMistakesToCreate.length > 0) {
    try {
      const batch = writeBatch(db);
      for (const entry of localMistakesToCreate.slice(0, 50)) {
        batch.set(doc(db, 'users', uid, 'mistakes', entry.docId), {
          ...sanitizeMistakePayload(uid, entry.item),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, mistakesColPath);
    }
  }

  return {
    ...baseDefaults,
    sessionId: `auth_${uid.slice(0, 8)}`,
    uid,
    mode: 'authenticated',
    displayName,
    email,
    photoURL: user.photoURL || undefined,
    createdAt: localGuest.createdAt,
    pathConfig: mergedPathConfig,
    progress: {
      studiedSlugs: mergedStudied,
      drilledSlugs: cleanDrilled,
      masteredKanaIds: mergedMastered,
    },
    mistakes: mergedMistakes,
    gamification: localGuest.gamification,
  };
}

export async function syncPathConfigToCloud(
  uid: string,
  pathConfig: UserPathConfig
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      pathConfig: sanitizePathConfig(pathConfig),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncStudiedSlugsToCloud(
  uid: string,
  studiedSlugs: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      studiedSlugs: sanitizeSlugArray(studiedSlugs, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncDrilledSlugsToCloud(
  uid: string,
  drilledSlugs: ProgressStats['drilledSlugs']
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      drilledSlugs: sanitizeDrilledMap(drilledSlugs),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertMistakeToCloud(
  uid: string,
  mistake: MistakeItem
): Promise<void> {
  const safeId = mistake.id.startsWith('m_') && /^[a-zA-Z0-9_\-]+$/.test(mistake.id)
    ? mistake.id.slice(0, 128)
    : toSafeMistakeDocId(mistake.id);
  const path = `users/${uid}/mistakes/${safeId}`;
  const ref = doc(db, 'users', uid, 'mistakes', safeId);

  try {
    const snap = await getDoc(ref);
    const payload = sanitizeMistakePayload(uid, mistake);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMistakeFromCloud(
  uid: string,
  mistakeId: string
): Promise<void> {
  const safeId = mistakeId.startsWith('m_') && /^[a-zA-Z0-9_\-]+$/.test(mistakeId)
    ? mistakeId.slice(0, 128)
    : toSafeMistakeDocId(mistakeId);
  const path = `users/${uid}/mistakes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mistakes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearMistakesInCloud(
  uid: string,
  mistakeIds: string[]
): Promise<void> {
  if (mistakeIds.length === 0) return;
  const path = `users/${uid}/mistakes`;
  try {
    const batch = writeBatch(db);
    for (const id of mistakeIds.slice(0, 200)) {
      const safeId = id.startsWith('m_') && /^[a-zA-Z0-9_\-]+$/.test(id)
        ? id.slice(0, 128)
        : toSafeMistakeDocId(id);
      batch.delete(doc(db, 'users', uid, 'mistakes', safeId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetUserProgressInCloud(
  uid: string,
  fresh: GuestAccountState,
  existingMistakeIds: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      pathConfig: sanitizePathConfig(fresh.pathConfig),
      studiedSlugs: [],
      drilledSlugs: {},
      masteredKanaIds: [],
      updatedAt: serverTimestamp(),
    });
    if (existingMistakeIds.length > 0) {
      await clearMistakesInCloud(uid, existingMistakeIds);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
