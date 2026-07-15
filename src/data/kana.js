// 五十音完整数据（平假名 + 片假名），含清音、浊音、半浊音、拗音

// 清音（seion）
export const seion = [
  // あ行
  { hiragana: 'あ', katakana: 'ア', romaji: 'a',   row: 'あ行' },
  { hiragana: 'い', katakana: 'イ', romaji: 'i',   row: 'あ行' },
  { hiragana: 'う', katakana: 'ウ', romaji: 'u',   row: 'あ行' },
  { hiragana: 'え', katakana: 'エ', romaji: 'e',   row: 'あ行' },
  { hiragana: 'お', katakana: 'オ', romaji: 'o',   row: 'あ行' },
  // か行
  { hiragana: 'か', katakana: 'カ', romaji: 'ka',  row: 'か行' },
  { hiragana: 'き', katakana: 'キ', romaji: 'ki',  row: 'か行' },
  { hiragana: 'く', katakana: 'ク', romaji: 'ku',  row: 'か行' },
  { hiragana: 'け', katakana: 'ケ', romaji: 'ke',  row: 'か行' },
  { hiragana: 'こ', katakana: 'コ', romaji: 'ko',  row: 'か行' },
  // さ行
  { hiragana: 'さ', katakana: 'サ', romaji: 'sa',  row: 'さ行' },
  { hiragana: 'し', katakana: 'シ', romaji: 'shi', row: 'さ行' },
  { hiragana: 'す', katakana: 'ス', romaji: 'su',  row: 'さ行' },
  { hiragana: 'せ', katakana: 'セ', romaji: 'se',  row: 'さ行' },
  { hiragana: 'そ', katakana: 'ソ', romaji: 'so',  row: 'さ行' },
  // た行
  { hiragana: 'た', katakana: 'タ', romaji: 'ta',  row: 'た行' },
  { hiragana: 'ち', katakana: 'チ', romaji: 'chi', row: 'た行' },
  { hiragana: 'つ', katakana: 'ツ', romaji: 'tsu', row: 'た行' },
  { hiragana: 'て', katakana: 'テ', romaji: 'te',  row: 'た行' },
  { hiragana: 'と', katakana: 'ト', romaji: 'to',  row: 'た行' },
  // な行
  { hiragana: 'な', katakana: 'ナ', romaji: 'na',  row: 'な行' },
  { hiragana: 'に', katakana: 'ニ', romaji: 'ni',  row: 'な行' },
  { hiragana: 'ぬ', katakana: 'ヌ', romaji: 'nu',  row: 'な行' },
  { hiragana: 'ね', katakana: 'ネ', romaji: 'ne',  row: 'な行' },
  { hiragana: 'の', katakana: 'ノ', romaji: 'no',  row: 'な行' },
  // は行
  { hiragana: 'は', katakana: 'ハ', romaji: 'ha',  row: 'は行' },
  { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi',  row: 'は行' },
  { hiragana: 'ふ', katakana: 'フ', romaji: 'fu',  row: 'は行' },
  { hiragana: 'へ', katakana: 'ヘ', romaji: 'he',  row: 'は行' },
  { hiragana: 'ほ', katakana: 'ホ', romaji: 'ho',  row: 'は行' },
  // ま行
  { hiragana: 'ま', katakana: 'マ', romaji: 'ma',  row: 'ま行' },
  { hiragana: 'み', katakana: 'ミ', romaji: 'mi',  row: 'ま行' },
  { hiragana: 'む', katakana: 'ム', romaji: 'mu',  row: 'ま行' },
  { hiragana: 'め', katakana: 'メ', romaji: 'me',  row: 'ま行' },
  { hiragana: 'も', katakana: 'モ', romaji: 'mo',  row: 'ま行' },
  // や行
  { hiragana: 'や', katakana: 'ヤ', romaji: 'ya',  row: 'や行' },
  { hiragana: 'ゆ', katakana: 'ユ', romaji: 'yu',  row: 'や行' },
  { hiragana: 'よ', katakana: 'ヨ', romaji: 'yo',  row: 'や行' },
  // ら行
  { hiragana: 'ら', katakana: 'ラ', romaji: 'ra',  row: 'ら行' },
  { hiragana: 'り', katakana: 'リ', romaji: 'ri',  row: 'ら行' },
  { hiragana: 'る', katakana: 'ル', romaji: 'ru',  row: 'ら行' },
  { hiragana: 'れ', katakana: 'レ', romaji: 're',  row: 'ら行' },
  { hiragana: 'ろ', katakana: 'ロ', romaji: 'ro',  row: 'ら行' },
  // わ行 + ん
  { hiragana: 'わ', katakana: 'ワ', romaji: 'wa',  row: 'わ行' },
  { hiragana: 'を', katakana: 'ヲ', romaji: 'wo',  row: 'わ行' },
  { hiragana: 'ん', katakana: 'ン', romaji: 'n',   row: 'ん' },
]

// 浊音（dakuon）+ 半浊音（handakuon）
export const dakuon = [
  // が行
  { hiragana: 'が', katakana: 'ガ', romaji: 'ga',  row: 'が行' },
  { hiragana: 'ぎ', katakana: 'ギ', romaji: 'gi',  row: 'が行' },
  { hiragana: 'ぐ', katakana: 'グ', romaji: 'gu',  row: 'が行' },
  { hiragana: 'げ', katakana: 'ゲ', romaji: 'ge',  row: 'が行' },
  { hiragana: 'ご', katakana: 'ゴ', romaji: 'go',  row: 'が行' },
  // ざ行
  { hiragana: 'ざ', katakana: 'ザ', romaji: 'za',  row: 'ざ行' },
  { hiragana: 'じ', katakana: 'ジ', romaji: 'ji',  row: 'ざ行' },
  { hiragana: 'ず', katakana: 'ズ', romaji: 'zu',  row: 'ざ行' },
  { hiragana: 'ぜ', katakana: 'ゼ', romaji: 'ze',  row: 'ざ行' },
  { hiragana: 'ぞ', katakana: 'ゾ', romaji: 'zo',  row: 'ざ行' },
  // だ行
  { hiragana: 'だ', katakana: 'ダ', romaji: 'da',  row: 'だ行' },
  { hiragana: 'ぢ', katakana: 'ヂ', romaji: 'di',  row: 'だ行' },
  { hiragana: 'づ', katakana: 'ヅ', romaji: 'du',  row: 'だ行' },
  { hiragana: 'で', katakana: 'デ', romaji: 'de',  row: 'だ行' },
  { hiragana: 'ど', katakana: 'ド', romaji: 'do',  row: 'だ行' },
  // ば行
  { hiragana: 'ば', katakana: 'バ', romaji: 'ba',  row: 'ば行' },
  { hiragana: 'び', katakana: 'ビ', romaji: 'bi',  row: 'ば行' },
  { hiragana: 'ぶ', katakana: 'ブ', romaji: 'bu',  row: 'ば行' },
  { hiragana: 'べ', katakana: 'ベ', romaji: 'be',  row: 'ば行' },
  { hiragana: 'ぼ', katakana: 'ボ', romaji: 'bo',  row: 'ば行' },
  // ぱ行（半浊音）
  { hiragana: 'ぱ', katakana: 'パ', romaji: 'pa',  row: 'ぱ行' },
  { hiragana: 'ぴ', katakana: 'ピ', romaji: 'pi',  row: 'ぱ行' },
  { hiragana: 'ぷ', katakana: 'プ', romaji: 'pu',  row: 'ぱ行' },
  { hiragana: 'ぺ', katakana: 'ペ', romaji: 'pe',  row: 'ぱ行' },
  { hiragana: 'ぽ', katakana: 'ポ', romaji: 'po',  row: 'ぱ行' },
]

// 拗音（youon）
export const youon = [
  // き+や行
  { hiragana: 'きゃ', katakana: 'キャ', romaji: 'kya', row: 'き拗音' },
  { hiragana: 'きゅ', katakana: 'キュ', romaji: 'kyu', row: 'き拗音' },
  { hiragana: 'きょ', katakana: 'キョ', romaji: 'kyo', row: 'き拗音' },
  // し
  { hiragana: 'しゃ', katakana: 'シャ', romaji: 'sha', row: 'し拗音' },
  { hiragana: 'しゅ', katakana: 'シュ', romaji: 'shu', row: 'し拗音' },
  { hiragana: 'しょ', katakana: 'ショ', romaji: 'sho', row: 'し拗音' },
  // ち
  { hiragana: 'ちゃ', katakana: 'チャ', romaji: 'cha', row: 'ち拗音' },
  { hiragana: 'ちゅ', katakana: 'チュ', romaji: 'chu', row: 'ち拗音' },
  { hiragana: 'ちょ', katakana: 'チョ', romaji: 'cho', row: 'ち拗音' },
  // に
  { hiragana: 'にゃ', katakana: 'ニャ', romaji: 'nya', row: 'に拗音' },
  { hiragana: 'にゅ', katakana: 'ニュ', romaji: 'nyu', row: 'に拗音' },
  { hiragana: 'にょ', katakana: 'ニョ', romaji: 'nyo', row: 'に拗音' },
  // ひ
  { hiragana: 'ひゃ', katakana: 'ヒャ', romaji: 'hya', row: 'ひ拗音' },
  { hiragana: 'ひゅ', katakana: 'ヒュ', romaji: 'hyu', row: 'ひ拗音' },
  { hiragana: 'ひょ', katakana: 'ヒョ', romaji: 'hyo', row: 'ひ拗音' },
  // み
  { hiragana: 'みゃ', katakana: 'ミャ', romaji: 'mya', row: 'み拗音' },
  { hiragana: 'みゅ', katakana: 'ミュ', romaji: 'myu', row: 'み拗音' },
  { hiragana: 'みょ', katakana: 'ミョ', romaji: 'myo', row: 'み拗音' },
  // り
  { hiragana: 'りゃ', katakana: 'リャ', romaji: 'rya', row: 'り拗音' },
  { hiragana: 'りゅ', katakana: 'リュ', romaji: 'ryu', row: 'り拗音' },
  { hiragana: 'りょ', katakana: 'リョ', romaji: 'ryo', row: 'り拗音' },
  // ぎ
  { hiragana: 'ぎゃ', katakana: 'ギャ', romaji: 'gya', row: 'ぎ拗音' },
  { hiragana: 'ぎゅ', katakana: 'ギュ', romaji: 'gyu', row: 'ぎ拗音' },
  { hiragana: 'ぎょ', katakana: 'ギョ', romaji: 'gyo', row: 'ぎ拗音' },
  // じ
  { hiragana: 'じゃ', katakana: 'ジャ', romaji: 'ja',  row: 'じ拗音' },
  { hiragana: 'じゅ', katakana: 'ジュ', romaji: 'ju',  row: 'じ拗音' },
  { hiragana: 'じょ', katakana: 'ジョ', romaji: 'jo',  row: 'じ拗音' },
  // び
  { hiragana: 'びゃ', katakana: 'ビャ', romaji: 'bya', row: 'び拗音' },
  { hiragana: 'びゅ', katakana: 'ビュ', romaji: 'byu', row: 'び拗音' },
  { hiragana: 'びょ', katakana: 'ビョ', romaji: 'byo', row: 'び拗音' },
  // ぴ
  { hiragana: 'ぴゃ', katakana: 'ピャ', romaji: 'pya', row: 'ぴ拗音' },
  { hiragana: 'ぴゅ', katakana: 'ピュ', romaji: 'pyu', row: 'ぴ拗音' },
  { hiragana: 'ぴょ', katakana: 'ピョ', romaji: 'pyo', row: 'ぴ拗音' },
]
