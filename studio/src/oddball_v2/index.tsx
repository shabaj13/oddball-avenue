import {Composition, registerRoot} from 'remotion';
import {OddballTest5sV2} from './OddballTest5sV2';
import {OddballTest5sV3} from './OddballTest5sV3';
import {OddballTest5sV4} from './OddballTest5sV4';

const OddballV2Root = () => (
  <>
    <Composition
      id="OddballTest5sV2"
      component={OddballTest5sV2}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OddballTest5sV3"
      component={OddballTest5sV3}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OddballTest5sV4"
      component={OddballTest5sV4}
      durationInFrames={165}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);

registerRoot(OddballV2Root);
