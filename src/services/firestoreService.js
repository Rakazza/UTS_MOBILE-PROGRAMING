import {
  collection, addDoc, getDocs, updateDoc,
  deleteDoc, doc, onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from './firebase';

// ACTIVITIES
export const addActivity = async (uid, data) => {
  return addDoc(collection(db, 'users', uid, 'activities'), {
    ...data,
    createdAt: serverTimestamp(),
  });
};

export const getActivities = async (uid) => {
  const snap = await getDocs(collection(db, 'users', uid, 'activities'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const subscribeActivities = (uid, callback) => {
  return onSnapshot(
    collection(db, 'users', uid, 'activities'),
    { includeMetadataChanges: true },
    (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(data, snap.metadata);
    }
  );
};

export const getCachedActivities = async (uid) => {
  try {
    const cached = await AsyncStorage.getItem(`@activities_${uid}`);
    return cached ? JSON.parse(cached) : [];
  } catch {
    return [];
  }
};

export const updateActivity = (uid, activityId, data) =>
  updateDoc(doc(db, 'users', uid, 'activities', activityId), data);

export const deleteActivity = (uid, activityId) =>
  deleteDoc(doc(db, 'users', uid, 'activities', activityId));

// DECISIONS
export const saveDecision = async (uid, data) => {
  return addDoc(collection(db, 'users', uid, 'decisions'), {
    ...data,
    createdAt: serverTimestamp(),
  });
};

export const getCachedDecisions = async (uid) => {
  try {
    const cached = await AsyncStorage.getItem(`@decisions_${uid}`);
    return cached ? JSON.parse(cached) : [];
  } catch {
    return [];
  }
};

export const getDecisions = async (uid) => {
  const snap = await getDocs(collection(db, 'users', uid, 'decisions'));
  const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  const normalizeDate = (d) => {
    if (!d) return 0;
    if (typeof d === 'string') return new Date(d).getTime();
    if (d.seconds) return d.seconds * 1000;
    return new Date(d).getTime() || 0;
  };

  const sorted = data.sort((a, b) => normalizeDate(b.createdAt) - normalizeDate(a.createdAt));
  AsyncStorage.setItem(`@decisions_${uid}`, JSON.stringify(sorted)).catch(() => {});
  return sorted;
};

let isBulkDeleting = false;

export const subscribeDecisions = (uid, callback) => {
  return onSnapshot(
    collection(db, 'users', uid, 'decisions'),
    { includeMetadataChanges: true },
    (snap) => {
      if (isBulkDeleting) return;
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(data, snap.metadata);
    }
  );
};

export const deleteDecision = async (uid, decisionId) => {
  return deleteDoc(doc(db, 'users', uid, 'decisions', decisionId));
};

export const deleteAllDecisions = async (uid) => {
  isBulkDeleting = true;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'decisions'));
    const promises = snap.docs.map(d => deleteDoc(d.ref));
    await Promise.all(promises);
  } finally {
    isBulkDeleting = false;
  }
};