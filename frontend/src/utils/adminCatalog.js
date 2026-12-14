import { HOSTELS_DATA, MOCK_SETS } from '../data/campusData';
import { EVENTS_DATA, JOBS_DATA, PRO_COURSES } from '../data/learnJobsData';

const CATALOG_CONFIG = {
  courses: { key: 'vetri360_catalog_courses', seed: PRO_COURSES },
  events: { key: 'vetri360_catalog_events', seed: EVENTS_DATA },
  jobs: { key: 'vetri360_catalog_jobs', seed: JOBS_DATA },
  hostels: { key: 'vetri360_catalog_hostels', seed: HOSTELS_DATA },
  mocks: { key: 'vetri360_catalog_mocks', seed: MOCK_SETS },
};

export function loadCatalog(kind) {
  const cfg = CATALOG_CONFIG[kind];
  if (!cfg) return [];
  try {
    const raw = localStorage.getItem(cfg.key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return cfg.seed;
}

export function saveCatalog(kind, items) {
  const cfg = CATALOG_CONFIG[kind];
  if (!cfg) return;
  try {
    localStorage.setItem(cfg.key, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
