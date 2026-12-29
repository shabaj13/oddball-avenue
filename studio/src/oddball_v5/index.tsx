import {Composition, registerRoot} from 'remotion';
import {OddballTest5sV5} from './OddballTest5sV5';

const OddballV5Root = () => (
  <Composition
    id="OddballTest5sV5"
    component={OddballTest5sV5}
    durationInFrames={165}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OddballV5Root);
