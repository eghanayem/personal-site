import { expect, test } from 'vite-plus/test'
import { isRude } from '../src/server/initials'

test('bad initials are caught, even in capitals or with numbers for letters', () => {
  for (const name of ['ass', 'ASS', ' ass ', 'a55', 'n1g', 'f4g', 'kkk', 's3x']) expect(isRude(name), name).toBe(true)
})

test('ordinary initials are fine', () => {
  for (const name of ['ejg', 'eg', 'e', 'abc', 'zzq', '455', '123', 'a1', 'sam', 'max', 'bob']) expect(isRude(name), name).toBe(false)
})
