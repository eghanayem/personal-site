import { expect, test } from 'vite-plus/test'
import { SCREENS, makeLevel } from './helpers/tengen'

test.each(SCREENS)('every tengen level can be finished on a %s', (_, w, h) => {
  for (let i = 0; i < 40; i++) expect(makeLevel(w, h)).toEqual({ finishable: true, safeStart: true })
}, 30_000)
