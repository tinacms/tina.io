import type { ComponentType } from 'react';
import type { PageBlocksWrappedStat } from 'tina/__generated__/types';
import { SceneFootnote } from './parts/SceneFootnote';
import { SceneHeading } from './parts/SceneHeading';
import { Climb } from './scenes/Climb';
import { ClosingGap } from './scenes/ClosingGap';
import { CommitDots } from './scenes/CommitDots';
import { HelloWall } from './scenes/HelloWall';
import { LiftOff } from './scenes/LiftOff';
import { Planet } from './scenes/Planet';
import { Takeover } from './scenes/Takeover';
import { ToScale } from './scenes/ToScale';
import { TwoJars } from './scenes/TwoJars';
import { Week } from './scenes/Week';
import type { SceneProps } from './types';

/** Tina names each template's type after the path to it. */
const PREFIX = 'PageBlocksWrappedStatScene';

const SCENES: Record<string, ComponentType<SceneProps<any>>> = {
  CommitDots,
  TwoJars,
  Planet,
  HelloWall,
  Climb,
  Takeover,
  ClosingGap,
  LiftOff,
  Week,
  ToScale,
};

/** One stat, told by the scene picked for it. */
export const WrappedStat = ({ data }: { data: PageBlocksWrappedStat }) => {
  const scene = data.scene?.[0];
  const Scene = SCENES[scene?.__typename?.replace(PREFIX, '') ?? ''];
  if (!Scene) {
    return (
      <section className="flex w-full flex-col items-center gap-10 px-4 py-24">
        <SceneHeading data={data} />
        <SceneFootnote data={data} />
      </section>
    );
  }
  return <Scene stat={data} data={scene} />;
};
