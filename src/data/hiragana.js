// 五十音数据 - 平假名 + 片假名
// 每课包含5个假名，共10课覆盖基础五十音

export const lessons = [
  {
    id: 1,
    title: "第1课 - あ行",
    description: "学习最基础的5个平假名",
    characters: [
      { hiragana: "あ", katakana: "ア", romaji: "a", meaning: "啊", mnemonic: "あ像一个人张嘴说'啊'" },
      { hiragana: "い", katakana: "イ", romaji: "i", meaning: "咦", mnemonic: "い像两根竖线，读'咦'" },
      { hiragana: "う", katakana: "ウ", romaji: "u", meaning: "呜", mnemonic: "う像一个小嘴巴，读'呜'" },
      { hiragana: "え", katakana: "エ", romaji: "e", meaning: "诶", mnemonic: "え像工字，读'诶'" },
      { hiragana: "お", katakana: "オ", romaji: "o", meaning: "哦", mnemonic: "お像一个圆圈，读'哦'" },
    ]
  },
  {
    id: 2,
    title: "第2课 - か行",
    description: "学习か行5个平假名",
    characters: [
      { hiragana: "か", katakana: "カ", romaji: "ka", meaning: "卡", mnemonic: "か像一把刀，读'卡'" },
      { hiragana: "き", katakana: "キ", romaji: "ki", meaning: "机", mnemonic: "き像一把钥匙，读'机'" },
      { hiragana: "く", katakana: "ク", romaji: "ku", meaning: "酷", mnemonic: "く像一个角，读'酷'" },
      { hiragana: "け", katakana: "ケ", romaji: "ke", meaning: "克", mnemonic: "け像一个人，读'克'" },
      { hiragana: "こ", katakana: "コ", romaji: "ko", meaning: "可", mnemonic: "こ像两条横线，读'可'" },
    ]
  },
  {
    id: 3,
    title: "第3课 - さ行",
    description: "学习さ行5个平假名",
    characters: [
      { hiragana: "さ", katakana: "サ", romaji: "sa", meaning: "萨", mnemonic: "さ像一个叉，读'萨'" },
      { hiragana: "し", katakana: "シ", romaji: "shi", meaning: "西", mnemonic: "し像一个钩子，读'西'" },
      { hiragana: "す", katakana: "ス", romaji: "su", meaning: "苏", mnemonic: "す像一个漩涡，读'苏'" },
      { hiragana: "せ", katakana: "セ", romaji: "se", meaning: "色", mnemonic: "せ像一个人坐着，读'色'" },
      { hiragana: "そ", katakana: "ソ", romaji: "so", meaning: "索", mnemonic: "そ像一条蛇，读'索'" },
    ]
  },
  {
    id: 4,
    title: "第4课 - た行",
    description: "学习た行5个平假名",
    characters: [
      { hiragana: "た", katakana: "タ", romaji: "ta", meaning: "塔", mnemonic: "た像一个十字架，读'塔'" },
      { hiragana: "ち", katakana: "チ", romaji: "chi", meaning: "吃", mnemonic: "ち像一个小鸟，读'吃'" },
      { hiragana: "つ", katakana: "ツ", romaji: "tsu", meaning: "次", mnemonic: "つ像一个月牙，读'次'" },
      { hiragana: "て", katakana: "テ", romaji: "te", meaning: "特", mnemonic: "て像一根钉子，读'特'" },
      { hiragana: "と", katakana: "ト", romaji: "to", meaning: "托", mnemonic: "と像一个陀螺，读'托'" },
    ]
  },
  {
    id: 5,
    title: "第5课 - な行",
    description: "学习な行5个平假名",
    characters: [
      { hiragana: "な", katakana: "ナ", romaji: "na", meaning: "那", mnemonic: "な像一个人，读'那'" },
      { hiragana: "に", katakana: "ニ", romaji: "ni", meaning: "你", mnemonic: "に像两条横线，读'你'" },
      { hiragana: "ぬ", katakana: "ヌ", romaji: "nu", meaning: "努", mnemonic: "ぬ像一个结，读'努'" },
      { hiragana: "ね", katakana: "ネ", romaji: "ne", meaning: "呢", mnemonic: "ね像一只猫，读'呢'" },
      { hiragana: "の", katakana: "ノ", romaji: "no", meaning: "诺", mnemonic: "の像一个螺旋，读'诺'" },
    ]
  },
  {
    id: 6,
    title: "第6课 - は行",
    description: "学习は行5个平假名",
    characters: [
      { hiragana: "は", katakana: "ハ", romaji: "ha", meaning: "哈", mnemonic: "は像一个人张嘴，读'哈'" },
      { hiragana: "ひ", katakana: "ヒ", romaji: "hi", meaning: "嘿", mnemonic: "ひ像一个笑脸，读'嘿'" },
      { hiragana: "ふ", katakana: "フ", romaji: "fu", meaning: "夫", mnemonic: "ふ像一朵花，读'夫'" },
      { hiragana: "へ", katakana: "ヘ", romaji: "he", meaning: "嗨", mnemonic: "へ像一座山，读'嗨'" },
      { hiragana: "ほ", katakana: "ホ", romaji: "ho", meaning: "哦", mnemonic: "ほ像一个十字，读'哦'" },
    ]
  },
  {
    id: 7,
    title: "第7课 - ま行",
    description: "学习ま行5个平假名",
    characters: [
      { hiragana: "ま", katakana: "マ", romaji: "ma", meaning: "妈", mnemonic: "ま像一个妈妈，读'妈'" },
      { hiragana: "み", katakana: "ミ", romaji: "mi", meaning: "米", mnemonic: "み像三条线，读'米'" },
      { hiragana: "む", katakana: "ム", romaji: "mu", meaning: "木", mnemonic: "む像一头牛，读'木'" },
      { hiragana: "め", katakana: "メ", romaji: "me", meaning: "美", mnemonic: "め像一只眼睛，读'美'" },
      { hiragana: "も", katakana: "モ", romaji: "mo", meaning: "摩", mnemonic: "も像一条毛毛虫，读'摩'" },
    ]
  },
  {
    id: 8,
    title: "第8课 - や行 + わ行",
    description: "学习や行和わ行",
    characters: [
      { hiragana: "や", katakana: "ヤ", romaji: "ya", meaning: "呀", mnemonic: "や像一个叉，读'呀'" },
      { hiragana: "ゆ", katakana: "ユ", romaji: "yu", meaning: "鱼", mnemonic: "ゆ像一条鱼，读'鱼'" },
      { hiragana: "よ", katakana: "ヨ", romaji: "yo", meaning: "哟", mnemonic: "よ像一个钩，读'哟'" },
      { hiragana: "わ", katakana: "ワ", romaji: "wa", meaning: "哇", mnemonic: "わ像一个弯曲，读'哇'" },
      { hiragana: "を", katakana: "ヲ", romaji: "wo", meaning: "哦", mnemonic: "を像一个复杂的形状，读'哦'，常用作助词" },
    ]
  },
  {
    id: 9,
    title: "第9课 - ら行 + ん",
    description: "学习ら行和鼻音ん",
    characters: [
      { hiragana: "ら", katakana: "ラ", romaji: "ra", meaning: "拉", mnemonic: "ら像一个拉链，读'拉'" },
      { hiragana: "り", katakana: "リ", romaji: "ri", meaning: "里", mnemonic: "り像两条竖线，读'里'" },
      { hiragana: "る", katakana: "ル", romaji: "ru", meaning: "路", mnemonic: "る像一条路，读'路'" },
      { hiragana: "れ", katakana: "レ", romaji: "re", meaning: "勒", mnemonic: "れ像一个人，读'勒'" },
      { hiragana: "ろ", katakana: "ロ", romaji: "ro", meaning: "罗", mnemonic: "ろ像一个方框，读'罗'" },
    ]
  },
  {
    id: 10,
    title: "第10课 - 浊音入门",
    description: "学习常用浊音假名",
    characters: [
      { hiragana: "ん", katakana: "ン", romaji: "n", meaning: "嗯", mnemonic: "ん是唯一的鼻音，读'嗯'" },
      { hiragana: "が", katakana: "ガ", romaji: "ga", meaning: "嘎", mnemonic: "が是か加浊点，读'嘎'" },
      { hiragana: "ざ", katakana: "ザ", romaji: "za", meaning: "扎", mnemonic: "ざ是さ加浊点，读'扎'" },
      { hiragana: "だ", katakana: "ダ", romaji: "da", meaning: "达", mnemonic: "だ是た加浊点，读'达'" },
      { hiragana: "ば", katakana: "バ", romaji: "ba", meaning: "巴", mnemonic: "ば是は加浊点，读'巴'" },
    ]
  }
]

// 完整五十音表（用于总览）
export const hiraganaTable = [
  // あ行
  [
    { hiragana: "あ", katakana: "ア", romaji: "a" },
    { hiragana: "い", katakana: "イ", romaji: "i" },
    { hiragana: "う", katakana: "ウ", romaji: "u" },
    { hiragana: "え", katakana: "エ", romaji: "e" },
    { hiragana: "お", katakana: "オ", romaji: "o" },
  ],
  // か行
  [
    { hiragana: "か", katakana: "カ", romaji: "ka" },
    { hiragana: "き", katakana: "キ", romaji: "ki" },
    { hiragana: "く", katakana: "ク", romaji: "ku" },
    { hiragana: "け", katakana: "ケ", romaji: "ke" },
    { hiragana: "こ", katakana: "コ", romaji: "ko" },
  ],
  // さ行
  [
    { hiragana: "さ", katakana: "サ", romaji: "sa" },
    { hiragana: "し", katakana: "シ", romaji: "shi" },
    { hiragana: "す", katakana: "ス", romaji: "su" },
    { hiragana: "せ", katakana: "セ", romaji: "se" },
    { hiragana: "そ", katakana: "ソ", romaji: "so" },
  ],
  // た行
  [
    { hiragana: "た", katakana: "タ", romaji: "ta" },
    { hiragana: "ち", katakana: "チ", romaji: "chi" },
    { hiragana: "つ", katakana: "ツ", romaji: "tsu" },
    { hiragana: "て", katakana: "テ", romaji: "te" },
    { hiragana: "と", katakana: "ト", romaji: "to" },
  ],
  // な行
  [
    { hiragana: "な", katakana: "ナ", romaji: "na" },
    { hiragana: "に", katakana: "ニ", romaji: "ni" },
    { hiragana: "ぬ", katakana: "ヌ", romaji: "nu" },
    { hiragana: "ね", katakana: "ネ", romaji: "ne" },
    { hiragana: "の", katakana: "ノ", romaji: "no" },
  ],
  // は行
  [
    { hiragana: "は", katakana: "ハ", romaji: "ha" },
    { hiragana: "ひ", katakana: "ヒ", romaji: "hi" },
    { hiragana: "ふ", katakana: "フ", romaji: "fu" },
    { hiragana: "へ", katakana: "ヘ", romaji: "he" },
    { hiragana: "ほ", katakana: "ホ", romaji: "ho" },
  ],
  // ま行
  [
    { hiragana: "ま", katakana: "マ", romaji: "ma" },
    { hiragana: "み", katakana: "ミ", romaji: "mi" },
    { hiragana: "む", katakana: "ム", romaji: "mu" },
    { hiragana: "め", katakana: "メ", romaji: "me" },
    { hiragana: "も", katakana: "モ", romaji: "mo" },
  ],
  // や行
  [
    { hiragana: "や", katakana: "ヤ", romaji: "ya" },
    { hiragana: "ゆ", katakana: "ユ", romaji: "yu" },
    { hiragana: "よ", katakana: "ヨ", romaji: "yo" },
  ],
  // ら行
  [
    { hiragana: "ら", katakana: "ラ", romaji: "ra" },
    { hiragana: "り", katakana: "リ", romaji: "ri" },
    { hiragana: "る", katakana: "ル", romaji: "ru" },
    { hiragana: "れ", katakana: "レ", romaji: "re" },
    { hiragana: "ろ", katakana: "ロ", romaji: "ro" },
  ],
  // わ行 + ん
  [
    { hiragana: "わ", katakana: "ワ", romaji: "wa" },
    { hiragana: "を", katakana: "ヲ", romaji: "wo" },
    { hiragana: "ん", katakana: "ン", romaji: "n" },
  ],
]

export const rowNames = ["あ行", "か行", "さ行", "た行", "な行", "は行", "ま行", "や行", "ら行", "わ行"]
