import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { workspaceApi } from '../api/workspaceApi';

const DEFAULT_SETTINGS = {
  displayName: 'Workspace User',
  email: '',
  initials: 'WU',
  defaultDateRange: '90d',
  defaultAppId: 'all',
  pageSize: 10,
  theme: 'system'
};

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hasUsers, setHasUsers] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [apps, setApps] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [collections, setCollections] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [features, setFeatures] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [authRes, data] = await Promise.all([
        workspaceApi.getMe(),
        workspaceApi.getWorkspace()
      ]);

      setUser(authRes.authenticated ? authRes.user : null);
      setHasUsers(Boolean(authRes.hasUsers));
      setAuthChecked(true);

      setApps(Array.isArray(data.apps) ? data.apps : []);
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setCollections(Array.isArray(data.collections) ? data.collections : []);
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setFeatures(Array.isArray(data.features) ? data.features : []);
      setSettings({ ...DEFAULT_SETTINGS, ...(data.settings || {}) });
      setApiConnected(true);
    } catch (err) {
      console.error('Failed loading workspace from MongoDB API:', err.message);
      setApiConnected(false);
      setAuthChecked(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const registerUser = useCallback(async ({ name, email, password }) => {
    const res = await workspaceApi.register({ name, email, password });
    setUser(res.user);
    setHasUsers(true);
    setSettings((prev) => ({
      ...prev,
      displayName: res.user.name,
      email: res.user.email,
      initials: res.user.initials
    }));
    return res.user;
  }, []);

  const loginUser = useCallback(async ({ email, password }) => {
    const res = await workspaceApi.login({ email, password });
    setUser(res.user);
    setHasUsers(true);
    setSettings((prev) => ({
      ...prev,
      displayName: res.user.name,
      email: res.user.email,
      initials: res.user.initials
    }));
    return res.user;
  }, []);

  const logoutUser = useCallback(async () => {
    await workspaceApi.logout();
    setUser(null);
  }, []);

  const addApp = useCallback(async (newApp) => {
    const saved = await workspaceApi.createApp(newApp);
    setApps((prev) => [saved, ...prev]);
    return saved;
  }, []);

  const editApp = useCallback(async (updatedApp) => {
    const saved = await workspaceApi.updateApp(updatedApp.id, updatedApp);
    setApps((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
    return saved;
  }, []);

  const removeApp = useCallback(async (appId) => {
    await workspaceApi.deleteApp(appId);
    setApps((prev) => prev.filter((a) => a.id !== appId));
  }, []);

  const addReviews = useCallback(async (newReviews) => {
    const res = await workspaceApi.bulkCreateReviews(newReviews);
    const items = Array.isArray(res?.inserted) ? res.inserted : Array.isArray(res) ? res : [];
    if (items.length > 0) {
      setReviews((prev) => [...items, ...prev]);
    }
    if (Array.isArray(res?.alerts)) {
      setAlerts(res.alerts);
    }
    return {
      inserted: items,
      insertedCount: res?.insertedCount ?? items.length,
      skippedCount: res?.skippedCount ?? 0,
      newAlertsCount: res?.newAlertsCount ?? 0
    };
  }, []);

  const updateReview = useCallback(async (reviewId, patch) => {
    const saved = await workspaceApi.updateReview(reviewId, patch);
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? saved : r)));
    return saved;
  }, []);

  const bulkUpdate = useCallback(async (ids, patch) => {
    await workspaceApi.bulkUpdateReviews(ids, patch);
    const idSet = new Set(ids);
    setReviews((prev) => prev.map((r) => (idSet.has(r.id) ? { ...r, ...patch } : r)));
  }, []);

  const addCollectionJob = useCallback(async (job, generatedReviews = []) => {
    const res = await workspaceApi.createCollectionJob(job, generatedReviews);
    const savedJob = res?.job || job;
    const inserted = Array.isArray(res?.insertedReviews) ? res.insertedReviews : [];
    setCollections((prev) => [savedJob, ...prev]);
    if (inserted.length > 0) {
      setReviews((prev) => [...inserted, ...prev]);
    }
    if (Array.isArray(res?.alerts)) {
      setAlerts(res.alerts);
    }
    return {
      job: savedJob,
      insertedCount: res?.insertedCount ?? inserted.length,
      skippedCount: res?.skippedCount ?? 0,
      newAlertsCount: res?.newAlertsCount ?? 0
    };
  }, []);

  const scrapeCollection = useCallback(async (payload) => {
    const res = await workspaceApi.scrapeReviews(payload);
    const savedJob = res?.job;
    const inserted = Array.isArray(res?.insertedReviews) ? res.insertedReviews : [];
    if (savedJob) {
      setCollections((prev) => [savedJob, ...prev]);
    }
    if (inserted.length > 0) {
      setReviews((prev) => [...inserted, ...prev]);
    }
    if (Array.isArray(res?.alerts)) {
      setAlerts(res.alerts);
    }
    return {
      job: savedJob,
      insertedCount: res?.insertedCount ?? inserted.length,
      skippedCount: res?.skippedCount ?? 0,
      fetchedCount: res?.fetchedCount ?? inserted.length,
      totalScanned: res?.totalScanned ?? inserted.length,
      newAlertsCount: res?.newAlertsCount ?? 0
    };
  }, []);

  const addAlert = useCallback(async (rule) => {
    const saved = await workspaceApi.createAlert(rule);
    setAlerts((prev) => [saved, ...prev]);
    return saved;
  }, []);

  const updateAlert = useCallback(async (id, patch) => {
    const saved = await workspaceApi.updateAlert(id, patch);
    setAlerts((prev) => prev.map((r) => (r.id === id ? saved : r)));
    return saved;
  }, []);

  const removeAlert = useCallback(async (id) => {
    await workspaceApi.deleteAlert(id);
    setAlerts((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addFeature = useCallback(async (feature) => {
    const saved = await workspaceApi.createFeature(feature);
    setFeatures((prev) => [saved, ...prev]);
    return saved;
  }, []);

  const updateFeature = useCallback(async (id, patch) => {
    const saved = await workspaceApi.updateFeature(id, patch);
    setFeatures((prev) => prev.map((f) => (f.id === id ? saved : f)));
    return saved;
  }, []);

  const saveUserSettings = useCallback(async (patch) => {
    const saved = await workspaceApi.updateSettings(patch);
    setSettings((prev) => ({ ...prev, ...saved }));
    return saved;
  }, []);

  const resetWorkspace = useCallback(async () => {
    const data = await workspaceApi.resetWorkspace();
    setApps(data.apps || []);
    setReviews(data.reviews || []);
    setCollections(data.collections || []);
    setAlerts(data.alerts || []);
    setFeatures(data.features || []);
    setSettings({ ...DEFAULT_SETTINGS, ...(data.settings || {}) });
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        hasUsers,
        authChecked,
        apps,
        reviews,
        collections,
        alerts,
        features,
        settings,
        loading,
        apiConnected,
        refreshWorkspace: loadWorkspace,
        registerUser,
        loginUser,
        logoutUser,
        addApp,
        editApp,
        removeApp,
        addReviews,
        updateReview,
        bulkUpdate,
        addCollectionJob,
        scrapeCollection,
        addAlert,
        updateAlert,
        removeAlert,
        addFeature,
        updateFeature,
        saveUserSettings,
        resetWorkspace
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
