export type Song = { playing: boolean; title: string; artist: string; explicit: boolean; link: string; cover: string; from?: 'listenbrainz' }
export type Film = { title: string; year: string; watched: string; stars: string; link: string; poster: string }
export type Race = { track: string; place: number; players: number; time: string; when: string; link?: string }
export type Wii = { vr: number; week: number; seen: string; mii: string; race?: Race | null }
export type Test = { wpm: number; acc: number; seconds: string; when: number }
export type Typing = { wpm: number; acc: number; when?: number; last?: Test | null }
