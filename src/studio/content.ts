import type {MouseEvent} from 'react'
import type {Division} from '../themes'
export type Entry={enter:(d:Division,e:MouseEvent<HTMLElement>)=>void}
const youtubeChannel='https://www.youtube.com/@lampt_official'
export const studio={
 video:'', youtubeId:'',
 links:{YouTube:youtubeChannel,Instagram:'','X / Twitter':''}
}
export const technology={
 research:`research/
├── computer-graphics/
│   ├── rendering/
│   └── shaders/
├── game-engine/
├── technical-art/
└── operating-systems/`
}
export const art={
 designer:'M6B1',fields:['illustration','character','development','direction']
}
export const music={
 // Paste a public Spotify item URL and a YouTube video URL here.
 embeds:{Spotify:'',YouTube:''},
 paragraphs:[] as string[],
 artist:'',bio:'',intro:'',goal:'',audio:'',
 fields:['soundtrack','production','soundDesign'],
 links:{YouTube:youtubeChannel,Spotify:''}
}
