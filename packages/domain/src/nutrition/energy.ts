import type { Sex } from '../schemas/constants.ts';

/** What the energy estimate reads from the profile. Missing values fall back to defaults. */
export interface BodyProfile {
  sex: Sex | null;
  birthYear: number | null;
  heightCm: number | null;
  weightKg: number | null;
}

/** Used when the profile has no value, so the estimate can still run (and says so). */
const DEFAULTS = { weightKg: 70, heightCm: 170, age: 35 } as const;

export interface ResolvedBody {
  sex: Sex | null;
  age: number;
  heightCm: number;
  weightKg: number;
  /** True when any input came from DEFAULTS; the UI asks the trainee to fill in the profile. */
  isEstimated: boolean;
}

export const resolveBody = (profile: BodyProfile, currentYear: number): ResolvedBody => {
  const age =
    profile.birthYear === null
      ? null
      : Math.min(Math.max(currentYear - profile.birthYear, 14), 100);
  return {
    sex: profile.sex,
    age: age ?? DEFAULTS.age,
    heightCm: profile.heightCm ?? DEFAULTS.heightCm,
    weightKg: profile.weightKg ?? DEFAULTS.weightKg,
    isEstimated: age === null || profile.heightCm === null || profile.weightKg === null,
  };
};

/** Mifflin-St Jeor resting energy. Without a male/female answer it uses the midpoint offset. */
export const restingEnergy = (body: ResolvedBody): number => {
  const offset = body.sex === 'male' ? 5 : body.sex === 'female' ? -161 : -78;
  return Math.round(10 * body.weightKg + 6.25 * body.heightCm - 5 * body.age + offset);
};

/** Everyday movement outside training, as a multiple of resting energy ("lightly active"). */
const DAILY_LIFE_FACTOR = 1.3;
/** Net energy of a mixed training hour, in kcal per kg of body weight (about 5 METs above rest). */
const TRAINING_KCAL_PER_KG_HOUR = 5;

/**
 * Estimated daily expenditure: resting energy times everyday movement, plus the planned training
 * averaged over the week.
 */
export const dailyExpenditure = (
  body: ResolvedBody,
  trainingDaysPerWeek: number,
  minutesPerSession: number,
): number => {
  const weeklyHours = (Math.max(trainingDaysPerWeek, 0) * Math.max(minutesPerSession, 0)) / 60;
  const training = (weeklyHours * TRAINING_KCAL_PER_KG_HOUR * body.weightKg) / 7;
  return Math.round(restingEnergy(body) * DAILY_LIFE_FACTOR + training);
};
