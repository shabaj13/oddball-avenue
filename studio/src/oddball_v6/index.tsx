import {Composition, registerRoot} from 'remotion';
import {OddballTest5_5sV6} from './OddballTest5_5sV6';

const OddballV6Root = () => (
  <Composition
    id="OddballTest5-5sV6"
    component={OddballTest5_5sV6}
    durationInFrames={165}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OddballV6Root);
