// Local to this install. Never infer whether someone rated the app.
export type ReviewState = { visits: number; firstDay: string; asked: boolean };
export const initialReview: ReviewState = { visits: 0, firstDay: '', asked: false };

export function readReview(value: unknown): ReviewState {
  const v = value as Partial<ReviewState> | null;
  if (v && typeof v.visits === 'number' && Number.isInteger(v.visits) && v.visits >= 0 && v.visits <= 3 &&
      typeof v.firstDay === 'string' && typeof v.asked === 'boolean') {
    // Older builds saved up to three visits. Preserve the one-request flag.
    return { visits: Math.min(2, v.visits), firstDay: v.firstDay, asked: v.asked };
  }
  // A bad counter is no reason to ask again.
  return { ...initialReview, asked: true };
}

export function recordVisit(state: ReviewState, today: string) {
  const next = { ...state, visits: Math.min(2, state.visits + 1), firstDay: state.firstDay || today };
  return { next, eligible: !state.asked && next.visits === 2 && today !== next.firstDay };
}

// One trip through any number of feature screens. Never count a background interval,
// the initial landing, a quick detour, or returning from checkout or onboarding.
export type ReviewPage = 'home' | 'feature' | 'skip';
export function reviewTrip() {
  let since: number | undefined;
  return (page: ReviewPage, now: number) => {
    if (page === 'feature') {
      since ??= now;
      return false;
    }
    const finished = page === 'home' && since !== undefined && now - since >= 15_000;
    since = undefined;
    return finished;
  };
}

export function reviewNote(now: number) {
  // Retire the launch wording even if this build stays installed for years.
  const intro = now < Date.UTC(2027, 1, 1) ? 'You could be one of the first to review this app. ' : '';
  return intro + 'I’m an indie developer keeping this app ad-free. Every honest review helps others find it. Thank you!';
}
