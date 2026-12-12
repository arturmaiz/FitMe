/** The facts of a training week, as the weekly check-in reviews them. */
export interface WeekReview {
  sessionsDone: number;
  sessionsPlanned: number;
  minutes: number;
  /** Average whole-workout RPE, or null when none was logged. */
  averageRpe: number | null;
  painReports: number;
  prs: number;
  /** What the weekly adaptation did: progressed, held, eased or deload counts. */
  adaptation: { kind: 'progress' | 'deload'; progressed: number; eased: number } | null;
}

/**
 * The check-in written without the model: when no API key is configured or the call fails.
 * Plain, neutral and always ending with one concrete next step.
 */
export const fallbackCheckin = (review: WeekReview): string => {
  const lines: string[] = [];
  if (review.sessionsPlanned > 0) {
    lines.push(
      `You trained ${String(review.sessionsDone)} of ${String(review.sessionsPlanned)} planned sessions this week (${String(review.minutes)} minutes).`,
    );
  } else {
    lines.push(`You logged ${String(review.sessionsDone)} sessions this week.`);
  }
  if (review.prs > 0)
    lines.push(`You set ${String(review.prs)} new personal best${review.prs > 1 ? 's' : ''}.`);
  if (review.painReports > 0) {
    lines.push(
      `You reported pain ${String(review.painReports)} time${review.painReports > 1 ? 's' : ''}; your plan steers around those movements.`,
    );
  }
  if (review.adaptation?.kind === 'deload') {
    lines.push('Next week is a lighter deload week so your body can absorb the work.');
  } else if (review.adaptation && review.adaptation.progressed > 0) {
    lines.push(`${String(review.adaptation.progressed)} exercises step up next week.`);
  }
  const step =
    review.painReports > 0
      ? 'Next step: keep every set pain-free, and tap "This hurts" the moment something feels off.'
      : review.sessionsPlanned > 0 && review.sessionsDone < review.sessionsPlanned
        ? 'Next step: put your first session of the week in your calendar now.'
        : 'Next step: keep the same rhythm and log how each session felt.';
  lines.push(step);
  return lines.join(' ');
};
