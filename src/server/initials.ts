/*
  !!! READ THIS FIRST !!!

  I DID NOT TYPE THIS LIST. I, Elias, did not sit down and think of every bad word that fits in three letters.
  It was generated for me, and it's only here so none of these end up on my leaderboards.

  Not all of them are bad words. A few (gay, jew) are perfectly good words that people use to be mean on
  leaderboards, so they're kept off too.

  And if one of these really is your initials: I am very, very sorry. Please take it up with your parents.
  Your middle name just isn't welcome here.
*/
const NOT_ON_MY_SITE = new Set(
  `ass azz fuc fuk fuq fux fck fkn fku fuu sht cum cnt cok coc coq cck dik dic dck dix pus vag vaj tit tts sex sux suk
   fap jiz jzz anl orl pis pnx hoe hor slt bch btc fag fgt fgs dyk nig nga ngr ngg kkk nzi jew jap kyk gyp gok wop spc spk pki wog abo
   gay rtd trd rpe kys kms wtf stf mfr sob pdo`.split(/\s+/),
)

// "a55" and "n1g" fool nobody. Numbers with no letters, like 455, are left alone.
const LETTERS: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g' }

export function isRude(initials: string) {
  const name = initials.trim().toLowerCase()
  return NOT_ON_MY_SITE.has(name) || (/[a-z]/.test(name) && NOT_ON_MY_SITE.has(name.replace(/\d/g, (d) => LETTERS[d] ?? d)))
}
