import type { ExerciseAnimation } from '../../engine/types';

/** The edited animation as a ready-to-paste `.anim.ts` file. */
export const exportAnimation = (name: string, animation: ExerciseAnimation): string => {
  const identifier = name.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());
  return `import type { ExerciseAnimation } from '../engine/types';

export const ${identifier}Animation: ExerciseAnimation = ${JSON.stringify(animation, null, 2)};
`;
};
