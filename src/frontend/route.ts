/**
 * Hash addresses, so each tab survives a refresh, the back button and bookmarks on
 * GitHub Pages, which has no server-side routing: "#/strength", "#/workouts/2026-12-22".
 */
export const tabs = [
  { id: 'home', label: 'Home' },
  { id: 'workouts', label: 'Workouts' },
  { id: 'strength', label: 'Strength' },
  { id: 'body', label: 'Body' },
] as const;

/** The histories on Home: "#/home/strength". The first one is open by default. */
export const historyTabs = [
  { id: 'workouts', label: 'Workouts' },
  { id: 'strength', label: 'Strength' },
  { id: 'body', label: 'Body' },
] as const;

export type TabId = (typeof tabs)[number]['id'];
export type HistoryId = (typeof historyTabs)[number]['id'];

export interface Route {
  tab: TabId;
  /** Day to open in the workout viewer */
  date?: string;
  /** History to open on Home */
  history: HistoryId;
}

/** Anything unrecognised opens Home, and so does "#/today", its address before it was Home. */
export function parseHash(hash: string): Route {
  const [, name, detail = ''] = hash.match(/^#\/?([a-z]+)(?:\/([\w-]+))?\/?$/) ?? [];
  const tab = tabs.find(t => t.id === name)?.id ?? 'home';
  const history = (tab === 'home' && historyTabs.find(t => t.id === detail)?.id) || 'workouts';
  return tab === 'workouts' && /^\d{4}-\d{2}-\d{2}$/.test(detail) ? { tab, date: detail, history } : { tab, history };
}

/** `detail` is a day on Workouts and a history on Home */
export function hashFor(tab: TabId, detail?: string): string {
  return `#/${tab}${detail ? `/${detail}` : ''}`;
}
