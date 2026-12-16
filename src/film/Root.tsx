import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { TOTAL_FRAMES, FPS } from "./timing";
import { Thumb1, Thumb2, Thumb3 } from "./Thumbs";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumb1" component={Thumb1} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Thumb2" component={Thumb2} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Thumb3" component={Thumb3} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
