import type { Session, SessionType } from '../types';

/** Heatmap ramp, shared with the marker beside a session's type */
export const typeColor: Record<SessionType, string> = {
  ME: 'var(--heat-me)',
  DE: 'var(--heat-de)',
  accessory: 'var(--heat-light)',
  recovery: 'var(--heat-light)',
  rest: 'var(--grid)',
};

export const typeLabel: Record<SessionType, string> = {
  ME: 'Max effort',
  DE: 'Dynamic effort',
  accessory: 'Light / bands',
  recovery: 'Recovery',
  rest: 'Rest',
};

/** The most recent session that's done and isn't a rest day (sessions run oldest → newest) */
export function latestWorkout(sessions: Session[]): Session | undefined {
  return sessions.findLast(s => !s.planned && s.type !== 'rest');
}
