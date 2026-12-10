import { Canvas } from '@react-three/fiber';
import { useMemo, useState } from 'react';

import { MUSCLES } from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { PageHeader } from '@design/primitives/PageHeader';
import { SelectField } from '@design/primitives/SelectField';
import { t } from '@shared/i18n/t';

import { ANIMATIONS } from '../../animations/registry';
import { JOINT_NAMES, type JointName } from '../../mannequin/skeleton';
import { PlayerScene } from '../../player/PlayerScene';
import { JointSliders } from './components/JointSliders';
import { KeyframeList } from './components/KeyframeList';
import { exportAnimation } from './exportAnimation';
import { usePoseEditor } from './usePoseEditor';

const ANIMATION_OPTIONS = Object.keys(ANIMATIONS).map((key) => ({ value: key, label: key }));
const JOINT_OPTIONS = JOINT_NAMES.map((joint) => ({ value: joint, label: joint }));
const NO_MUSCLES = MUSCLES.slice(0, 0);

/**
 * Dev-only keyframe editor at /dev/pose-editor: load an animation, pose each keyframe joint by
 * joint, preview it, and copy the result into an `.anim.ts` file.
 */
export const PoseEditor = () => {
  const [state, dispatch] = usePoseEditor();
  const [isPlaying, setIsPlaying] = useState(false);
  const keyframe = state.animation.keyframes[state.keyframeIndex];
  const seek = useMemo(() => (keyframe ? { t: keyframe.t } : null), [keyframe]);
  const code = useMemo(
    () => exportAnimation(state.source, state.animation),
    [state.source, state.animation],
  );

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <PageHeader title={t('poseEditor.title')} description={t('poseEditor.description')} />
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="bg-surface-1 border-border aspect-[4/3] overflow-hidden rounded-2xl border">
          <Canvas frameloop={isPlaying ? 'always' : 'demand'} camera={{ fov: 35 }}>
            <PlayerScene
              animation={state.animation}
              camera={state.animation.camera}
              isPlaying={isPlaying}
              speed={1}
              seek={isPlaying ? null : seek}
              targetMuscles={NO_MUSCLES}
              isHighlighting={false}
              onPhaseChange={() => undefined}
            />
          </Canvas>
        </div>
        <div className="flex flex-col gap-5">
          <SelectField
            id="pose-animation"
            label={t('poseEditor.animation')}
            options={ANIMATION_OPTIONS}
            value={state.source}
            onChange={(event) => {
              dispatch({ type: 'load', key: event.target.value });
            }}
          />
          <Button
            variant="secondary"
            onClick={() => {
              setIsPlaying(!isPlaying);
            }}
          >
            {isPlaying ? t('player.pause') : t('player.play')}
          </Button>
          <KeyframeList
            keyframes={state.animation.keyframes}
            selected={state.keyframeIndex}
            onSelect={(index) => {
              setIsPlaying(false);
              dispatch({ type: 'selectKeyframe', index });
            }}
            onAdd={() => {
              dispatch({ type: 'addKeyframe' });
            }}
            onRemove={() => {
              dispatch({ type: 'removeKeyframe' });
            }}
          />
          <SelectField
            id="pose-joint"
            label={t('poseEditor.joint')}
            options={JOINT_OPTIONS}
            value={state.joint}
            onChange={(event) => {
              dispatch({ type: 'selectJoint', joint: event.target.value as JointName });
            }}
          />
          <JointSliders
            rotation={keyframe?.pose[state.joint] ?? [0, 0, 0]}
            onRotate={(axis, degrees) => {
              setIsPlaying(false);
              dispatch({ type: 'rotate', axis, degrees });
            }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="pose-export" className="text-sm font-medium">
          {t('poseEditor.export')}
        </label>
        <textarea
          id="pose-export"
          readOnly
          value={code}
          rows={12}
          className="bg-surface-1 border-border rounded-xl border p-3 font-mono text-xs"
        />
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            void navigator.clipboard.writeText(code);
          }}
        >
          {t('poseEditor.copy')}
        </Button>
      </div>
    </main>
  );
};
