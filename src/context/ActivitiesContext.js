import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import {
  addActivity as dbAddActivity,
  updateActivity as dbUpdateActivity,
  deleteActivity as dbDeleteActivity,
  subscribeActivities,
  getCachedActivities,
  saveDecision as dbSaveDecision,
  subscribeDecisions,
  getCachedDecisions,
  deleteDecision as dbDeleteDecision,
  deleteAllDecisions as dbDeleteAllDecisions
} from '../services/firestoreService';

const ActivitiesContext = createContext({});

export const ActivitiesProvider = ({ children }) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setActivities([]);
      setDecisions([]);
      setLoading(false);
      return;
    }

    let unsubAct = () => { };
    let unsubDec = () => { };

    const init = async () => {
      setLoading(true);

      // Load caches for instant view
      const [cachedAct, cachedDec] = await Promise.all([
        getCachedActivities(user.uid),
        getCachedDecisions(user.uid)
      ]);

      if (cachedAct.length > 0) setActivities(cachedAct);
      if (cachedDec.length > 0) setDecisions(cachedDec);
      if (cachedAct.length > 0 || cachedDec.length > 0) setLoading(false);

      // Activities Listener
      unsubAct = subscribeActivities(user.uid, (serverData, metadata) => {
        setActivities(current => {
          // If update is from cache, merge it into current instead of replacing
          // This ensures we never lose data during local sync glitches
          if (metadata.fromCache) {
            const merged = [...current];
            serverData.forEach(s => {
              const idx = merged.findIndex(m => m.id === s.id || (String(m.id).startsWith('temp_') && m.name === s.name));
              if (idx > -1) merged[idx] = s;
              else merged.push(s);
            });
            return merged;
          }
          
          // If from server, serverData is the absolute truth, 
          // but we still keep pending temp items
          const tempItems = current.filter(a =>
            String(a.id).startsWith('temp_') && !serverData.some(s => s.name === a.name)
          );
          return [...serverData, ...tempItems];
        });
        setLoading(false);
      });

      // Decisions Listener
      unsubDec = subscribeDecisions(user.uid, (serverData, metadata) => {
        setDecisions(current => {
          const normalizeDate = (d) => {
            if (!d) return 0;
            if (typeof d === 'string') return new Date(d).getTime();
            if (d.seconds) return d.seconds * 1000;
            return new Date(d).getTime() || 0;
          };

          if (metadata.fromCache) {
            const merged = [...current];
            serverData.forEach(s => {
              const idx = merged.findIndex(m => m.id === s.id || (String(m.id).startsWith('temp_') && m.activityId === s.activityId && m.date === s.date));
              if (idx > -1) merged[idx] = s;
              else merged.push(s);
            });
            return merged.sort((a, b) => normalizeDate(b.createdAt) - normalizeDate(a.createdAt));
          }

          const tempItems = current.filter(d =>
            String(d.id).startsWith('temp_') && !serverData.some(s => s.activityId === d.activityId && s.date === d.date)
          );
          const combined = [...serverData, ...tempItems];
          return combined.sort((a, b) => normalizeDate(b.createdAt) - normalizeDate(a.createdAt));
        });
        setLoading(false);
      });
    };

    init();
    return () => { unsubAct(); unsubDec(); };
  }, [user]);

  useEffect(() => {
    if (user && !loading) {
      AsyncStorage.setItem(`@activities_${user.uid}`, JSON.stringify(activities)).catch(() => { });
    }
  }, [activities, user, loading]);

  useEffect(() => {
    if (user && !loading) {
      AsyncStorage.setItem(`@decisions_${user.uid}`, JSON.stringify(decisions)).catch(() => { });
    }
  }, [decisions, user, loading]);

  const addActivity = async (data) => {
    const tempId = 'temp_' + Date.now();
    const newItem = { id: tempId, ...data, createdAt: new Date().toISOString() };
    setActivities(prev => [...prev, newItem]);
    return dbAddActivity(user.uid, data);
  };

  const updateActivity = async (activityId, data) => {
    setActivities(prev => prev.map(a => a.id === activityId ? { ...a, ...data } : a));
    return dbUpdateActivity(user.uid, activityId, data);
  };

  const removeActivity = async (activityId) => {
    setActivities(prev => prev.filter(a => a.id !== activityId));
    return dbDeleteActivity(user.uid, activityId);
  };

  const saveDecision = async (data) => {
    const tempId = 'temp_' + Date.now();
    const newItem = { id: tempId, ...data, createdAt: new Date().toISOString() };
    setDecisions(prev => [newItem, ...prev]);
    return dbSaveDecision(user.uid, data);
  };

  const removeDecision = async (decisionId) => {
    setDecisions(prev => prev.filter(d => d.id !== decisionId));
    return dbDeleteDecision(user.uid, decisionId);
  };

  const clearHistory = async () => {
    setDecisions([]);
    AsyncStorage.removeItem(`@decisions_${user.uid}`).catch(() => { });
    return dbDeleteAllDecisions(user.uid);
  };

  return (
    <ActivitiesContext.Provider value={{
      activities,
      decisions,
      loading,
      addActivity,
      updateActivity,
      removeActivity,
      saveDecision,
      removeDecision,
      clearHistory,
    }}>
      {children}
    </ActivitiesContext.Provider>
  );
};

export const useActivities = () => useContext(ActivitiesContext);