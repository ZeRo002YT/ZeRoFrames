import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-900.css';
import { Story, defaults } from './Story';
import React from 'react';
import { Composition } from 'remotion';
export const RemotionRoot: React.FC = () => (
      <Composition id="BlenderStory" component={Story} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={defaults} calculateMetadata={({props})=>({durationInFrames:props.frames})}/>
);
