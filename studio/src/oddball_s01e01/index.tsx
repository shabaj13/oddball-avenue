import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {COLD_OPEN_TOTAL_FRAMES, ColdOpen16x9} from './ColdOpen16x9';
import {SHORT01_TOTAL_FRAMES, ColdOpen9x16} from './ColdOpen9x16';
import {SHORT02_TOTAL_FRAMES, Short02_Diner9x16} from './Short02_Diner9x16';
import {YouTubeBanner2560} from '../oddball_2d/branding/YouTubeBanner2560';

export const OddballS01E01Root: React.FC = () => {
  return (
    <>
      <Composition
        id="OddballS01E01ColdOpen"
        component={ColdOpen16x9}
        durationInFrames={COLD_OPEN_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="OddballS01E01Short01"
        component={ColdOpen9x16}
        durationInFrames={SHORT01_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OddballS01E01Short02"
        component={Short02_Diner9x16}
        durationInFrames={SHORT02_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OddballYouTubeBanner"
        component={YouTubeBanner2560}
        durationInFrames={1}
        fps={30}
        width={2560}
        height={1440}
      />
    </>
  );
};

registerRoot(OddballS01E01Root);
