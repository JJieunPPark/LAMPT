import type {MouseEvent} from 'react'
import type {Division} from '../themes'
export type Entry={enter:(d:Division,e:MouseEvent<HTMLElement>)=>void}
const youtubeChannel='https://www.youtube.com/@lampt_official'
export const studio={
 // Interim editorial copy. Each item is one paragraph.
 paragraphs:[
  'LAMPT Studio brings together three divisions: Technologies, Arts and Sounds.',
  'On this site, a single field of particles takes the shape of a light bulb, a code symbol, a sculpted head and a pair of musical notes. Each form offers a different way into the studio.',
  'The aim is to bring technology, visual art and music together, exploring how code can shape an image and how movement can suggest a rhythm.'
 ],
 video:'', youtubeId:'',
 links:{YouTube:youtubeChannel,Instagram:'','X / Twitter':''}
}
export const technology={
 about:`LAMPT Technologies is dedicated to
computer graphics, rendering systems,
and creative development tools.

Exploring the intersection of
engineering and visual expression.`,
 research:`research/
├── computer-graphics/
│   ├── rendering/
│   └── shaders/
├── game-engine/
├── technical-art/
└── operating-systems/`
}
export const art={
 designer:'M6B1',goal:'',fields:['Illustration','Character Design','Visual Development','Art Direction']
}
export const music={
 // Paste a public Spotify item URL and a YouTube video URL here.
 embeds:{Spotify:'',YouTube:''},
 paragraphs:[] as string[],
 artist:'',bio:'',intro:'',goal:'',audio:'',
 fields:['Original Soundtrack','Music Production','Sound Design'],
 links:{YouTube:youtubeChannel,Spotify:''}
}
