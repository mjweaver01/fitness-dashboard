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

export type TabId = (typeof tabs)[number]['id'];

export interface Route {
  tab: TabId;
  /** Day to open in the workout viewer */
  date?: string;
}

/** Anything unrecognised opens Home, and so does "#/today", its address before it was Home. */
export function parseHash(hash: string): Route {
  const [, name, date] = hash.match(/^#\/?([a-z]+)(?:\/(\d{4}-\d{2}-\d{2}))?\/?$/) ?? [];
  const tab = tabs.find(t => t.id === name)?.id ?? 'home';
  return tab === 'workouts' && date ? { tab, date } : { tab };
}

export function hashFor(tab: TabId, date?: string): string {
  return `#/${tab}${date ? `/${date}` : ''}`;
}
