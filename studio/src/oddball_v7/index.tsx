import {Composition, registerRoot} from 'remotion';
import {OddballTest5_5sV7} from './OddballTest5_5sV7';

const OddballV7Root = () => (
  <Composition
    id="OddballTest5-5sV7"
    component={OddballTest5_5sV7}
    durationInFrames={165}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OddballV7Root);
