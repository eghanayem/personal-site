import type { Song } from '../lib/types'

// The backup for when Spotify stops answering, for example without Premium. ListenBrainz is free and can
// record songs from many players. To turn it on, make an account at listenbrainz.org and put its name here.
const USER = ''

type Listen = {
  track_metadata: {
    track_name: string
    artist_name: string
    additional_info?: { origin_url?: string; spotify_id?: string; recording_mbid?: string }
    mbid_mapping?: { caa_id?: number; caa_release_mbid?: string; recording_mbid?: string }
  }
}

export function tidyListen({ track_metadata: t }: Listen, playing: boolean, user = USER): Song {
  const { caa_id, caa_release_mbid } = t.mbid_mapping ?? {}
  const id = t.mbid_mapping?.recording_mbid ?? t.additional_info?.recording_mbid
  const link = [t.additional_info?.spotify_id, t.additional_info?.origin_url].find((url) => url?.startsWith('https://'))
  return {
    playing, title: t.track_name, artist: t.artist_name, explicit: false, from: 'listenbrainz',
    link: link ?? (id ? `https://musicbrainz.org/recording/${id}` : `https://listenbrainz.org/user/${user}/`),
    cover: caa_id && caa_release_mbid ? `https://coverartarchive.org/release/${caa_release_mbid}/${caa_id}-250.jpg` : '',
  }
}

async function first(path: string, user: string) {
  const response = await fetch(`https://api.listenbrainz.org/1/user/${user}/${path}`, { headers: { 'User-Agent': 'personal-site' } })
  if (!response.ok) throw new Error(`listenbrainz answered ${response.status}`)
  return ((await response.json()) as { payload: { listens: Listen[] } }).payload.listens[0]
}

/** The song playing now, or the last one played. Nothing until there's an account to ask about. */
export async function lastListen(user = USER): Promise<Song | null> {
  if (!user) return null
  try {
    const now = await first('playing-now', user)
    if (now) return tidyListen(now, true, user)
    const last = await first('listens?count=1', user)
    return last ? tidyListen(last, false, user) : null
  } catch (error) {
    console.warn('listenbrainz:', (error as Error).message)
    return null
  }
}
