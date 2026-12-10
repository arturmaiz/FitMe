import { useReducer } from 'react';

import { ANIMATIONS } from '../../animations/registry';

import type { ExerciseAnimation, Keyframe } from '../../engine/types';
import type { JointName, Vec3 } from '../../mannequin/skeleton';

interface EditorState {
  source: string;
  animation: ExerciseAnimation;
  keyframeIndex: number;
  joint: JointName;
}

type EditorAction =
  | { type: 'load'; key: string }
  | { type: 'selectKeyframe'; index: number }
  | { type: 'selectJoint'; joint: JointName }
  | { type: 'rotate'; axis: 0 | 1 | 2; degrees: number }
  | { type: 'addKeyframe' }
  | { type: 'removeKeyframe' };

const FIRST_KEY = Object.keys(ANIMATIONS)[0] ?? 'squat';

const load = (key: string): EditorState => {
  const source = ANIMATIONS[key] ?? Object.values(ANIMATIONS)[0];
  if (!source) throw new Error('No animations registered');
  return {
    source: key,
    animation: structuredClone(source),
    keyframeIndex: 0,
    joint: 'pelvis',
  };
};

const updateKeyframe = (state: EditorState, update: (keyframe: Keyframe) => Keyframe) => ({
  ...state,
  animation: {
    ...state.animation,
    keyframes: state.animation.keyframes.map((keyframe, index) =>
      index === state.keyframeIndex ? update(keyframe) : keyframe,
    ),
  },
});

const reducer = (state: EditorState, action: EditorAction): EditorState => {
  switch (action.type) {
    case 'load':
      return load(action.key);
    case 'selectKeyframe':
      return { ...state, keyframeIndex: action.index };
    case 'selectJoint':
      return { ...state, joint: action.joint };
    case 'rotate':
      return updateKeyframe(state, (keyframe) => {
        const current: Vec3 = keyframe.pose[state.joint] ?? [0, 0, 0];
        const next = [...current] as [number, number, number];
        next[action.axis] = action.degrees;
        return { ...keyframe, pose: { ...keyframe.pose, [state.joint]: next } };
      });
    case 'addKeyframe': {
      // Duplicate the selected keyframe halfway to the next one.
      const { keyframes } = state.animation;
      const current = keyframes[state.keyframeIndex];
      const next = keyframes[state.keyframeIndex + 1];
      if (!current || !next) return state;
      const copy: Keyframe = { ...current, t: Number(((current.t + next.t) / 2).toFixed(3)) };
      return {
        ...state,
        keyframeIndex: state.keyframeIndex + 1,
        animation: {
          ...state.animation,
          keyframes: keyframes.toSpliced(state.keyframeIndex + 1, 0, copy),
        },
      };
    }
    case 'removeKeyframe': {
      const { keyframes } = state.animation;
      // The first and last keyframes bound the loop.
      if (state.keyframeIndex === 0 || state.keyframeIndex === keyframes.length - 1) return state;
      return {
        ...state,
        keyframeIndex: state.keyframeIndex - 1,
        animation: { ...state.animation, keyframes: keyframes.toSpliced(state.keyframeIndex, 1) },
      };
    }
  }
};

export const usePoseEditor = () => useReducer(reducer, FIRST_KEY, load);
