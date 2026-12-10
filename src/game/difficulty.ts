import type { CategoryWord } from './types'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export const LEVELS: { id: Level; label: string; blurb: string }[] = [
  { id: 'beginner', label: 'Beginner', blurb: 'Only the famous ones' },
  { id: 'intermediate', label: 'Medium', blurb: 'Famous + harder picks' },
  { id: 'advanced', label: 'Advanced', blurb: 'Everything + AI decks' },
]

// Everyone knows these: beginner uses only this list.
const EASY: Record<string, string[]> = {
  shonen: ['Naruto', 'One Piece', 'Dragon Ball Z', 'Bleach', 'Hunter x Hunter', 'My Hero Academia', 'Demon Slayer', 'Jujutsu Kaisen', 'One Punch Man', 'Chainsaw Man'],
  seinen: ['Attack on Titan', 'Death Note', 'Tokyo Ghoul', 'Code Geass', 'Neon Genesis Evangelion', 'Cowboy Bebop', 'Steins;Gate', 'Berserk'],
  isekai: ['Sword Art Online', 'Re:Zero', 'KonoSuba', 'That Time I Got Reincarnated as a Slime', 'Overlord', 'No Game No Life', 'Solo Leveling', "Frieren: Beyond Journey's End"],
  romance: ['Your Name', 'Toradora!', 'Kaguya-sama: Love Is War', 'Spy x Family', 'Fruits Basket', 'Horimiya', 'Weathering With You', 'A Silent Voice', 'Oshi no Ko', 'Your Lie in April'],
  sports: ['Haikyuu!!', 'Blue Lock', "Kuroko's Basketball", 'Slam Dunk', 'Hajime no Ippo', 'Yuri!!! on Ice', 'Captain Tsubasa', 'Initial D'],
  ghibli_movies: ['Spirited Away', 'My Neighbor Totoro', 'Princess Mononoke', "Howl's Moving Castle", "Kiki's Delivery Service", 'Ponyo', 'Castle in the Sky', 'Suzume', 'The Boy and the Heron', 'Grave of the Fireflies'],
  characters: ['Satoru Gojo', 'Monkey D. Luffy', 'Naruto Uzumaki', 'Goku', 'Levi Ackerman', 'Eren Yeager', 'Light Yagami', 'Itachi Uchiha', 'Kakashi Hatake', 'Roronoa Zoro', 'Vegeta', 'Tanjiro Kamado', 'Nezuko Kamado', 'Saitama', 'Ichigo Kurosaki', 'Anya Forger'],
  powers_items: ['Sharingan', 'Kamehameha', 'Bankai', 'Devil Fruit', 'Domain Expansion', 'Death Note', 'Super Saiyan', 'Rasengan', 'Dragon Balls', 'Haki', 'Titan Shifter', 'Poke Ball', 'Gear Fifth', 'Akatsuki'],
}

// Deep cuts: medium skips these, advanced keeps them.
const HARD: Record<string, string[]> = {
  shonen: ['Undead Unluck', 'Mashle', 'Saint Seiya', 'Fist of the North Star', 'D.Gray-man', 'Katekyo Hitman Reborn!', 'Yu Yu Hakusho', 'Soul Eater', 'Fire Force'],
  seinen: ['Pluto', 'Odd Taxi', 'Heavenly Delusion', '91 Days', 'Banana Fish', 'Dororo', 'Death Parade', 'Samurai Champloo', 'Monster', 'Akira'],
  isekai: ['Grimgar', 'Log Horizon', 'Saga of Tanya the Evil', 'Ranking of Kings', 'To Your Eternity', "Ancient Magus' Bride", 'Spice and Wolf', 'Magi', 'Shangri-La Frontier', 'Tower of God'],
  romance: ['Oregairu', 'Hyouka', 'Barakamon', 'Laid-Back Camp', 'March Comes in Like a Lion', 'Wotakoi', 'Maid Sama!', 'Saiki K.', 'Nichijou'],
  sports: ['Ashita no Joe', 'Keijo!!!!!!!!', 'Kaiji: Ultimate Survivor', 'Aoashi', 'Bakuten!!', 'Tsurune', 'Run with the Wind', 'Ping Pong the Animation', 'Major', 'Eyeshield 21', 'Yowamushi Pedal', 'MF Ghost', 'Megalo Box', 'Chihayafuru', 'Hikaru no Go', 'SK8 the Infinity'],
  ghibli_movies: ['Millennium Actress', 'Redline', 'Promare', 'A Whisker Away', 'Mirai', 'Josee, the Tiger and the Fish', 'Tokyo Godfathers', 'Whisper of the Heart', 'The Garden of Words', 'Porco Rosso'],
  characters: ['Griffith', 'Thorfinn', 'Sung Jin-Woo', 'Sosuke Aizen'],
  powers_items: ['Geass', 'Nen', 'Zanpakuto', 'Soul Society', "Sukuna's Fingers", 'Evangelion Unit-01'],
}

export function filterByLevel(
  words: Record<string, CategoryWord[]>,
  level: Level,
): Record<string, CategoryWord[]> {
  if (level === 'advanced') return words
  const out: Record<string, CategoryWord[]> = {}
  for (const [id, list] of Object.entries(words)) {
    if (level === 'beginner') {
      const easy = EASY[id]
      out[id] = easy ? list.filter((w) => easy.includes(w.word)) : list
    } else {
      const hard = HARD[id] ?? []
      out[id] = list.filter((w) => !hard.includes(w.word))
    }
  }
  return out
}

const KEY = 'imposter:level'

export function loadLevel(): Level {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v === 'beginner' || v === 'intermediate' || v === 'advanced') return v
  } catch {
    /* ignore */
  }
  return 'advanced'
}

export function saveLevel(level: Level) {
  try {
    localStorage.setItem(KEY, JSON.stringify(level))
  } catch {
    /* ignore */
  }
}
