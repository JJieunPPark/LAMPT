export const brand = {
 ink: '#000000', muted: '#777777', black: '#121214', white: '#FFFFFF',
 blue: '#2455FF', cyan: '#00E5FF',
 green: '#32E84D', magenta: '#F000AC',
 red: '#FF3038', yellow: '#FFE500'
} as const

export const themes = {
 Technologies: {color:brand.blue, alternate:brand.cyan, ink:brand.white, load:()=>import('./Technologies')},
 Arts: {color:brand.green, alternate:brand.magenta, ink:brand.black, load:()=>import('./Arts')},
 Sounds: {color:brand.red, alternate:brand.yellow, ink:brand.black, load:()=>import('./Sounds')}
}
export type Division = keyof typeof themes
export const divisions = Object.keys(themes) as Division[]
