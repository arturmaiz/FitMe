import type { Activity, Exercise, SafetyVerdict } from '@hayde/domain';

export interface LibraryFilter {
  search: string;
  activity: Activity | null;
  isSafeOnly: boolean;
  isMyEquipmentOnly: boolean;
}

export interface LibraryEntry {
  exercise: Exercise;
  verdict: SafetyVerdict;
}
