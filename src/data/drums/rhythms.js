// 架子鼓节奏型数据 — 对应图表中的16种节奏
// 每个节奏型包含：名称、时值、五线谱描述、简谱记谱、划拍、音符时值序列、练习题

// 音符类型常量
export const NOTE = {
  EIGHTH: 'eighth',           // 八分音符
  SIXTEENTH: 'sixteenth',     // 十六分音符
  DOTTED_EIGHTH: 'dotted_eighth', // 附点八分音符
  DOTTED_QUARTER: 'dotted_quarter', // 附点四分音符
  QUARTER: 'quarter',         // 四分音符
  TRIPLET: 'triplet',         // 三连音
}

// beats 数组：每个元素代表一个击打事件
//   time: 在1拍(或2拍)内的相对位置 0~1（或0~2）
//   type: NOTE 常量
//   velocity: 力度 0~1（主拍稍强）
//   label: 简谱字母标记

export const rhythms = [
  {
    id: 1,
    name: '二八',
    beats: 1,          // 占几拍
    description: '一拍内打两个八分音符，架子鼓入门基础节奏，均匀两击',
    solfege: 'X X',
    strokes: ['↓', '↑'],
    // 两个八分音符：0 和 0.5
    notes: [
      { time: 0,   type: NOTE.EIGHTH, velocity: 0.9, label: 'X' },
      { time: 0.5, type: NOTE.EIGHTH, velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '单手练习：右手打两个均匀八分音符', pattern: [0, 0.5], answer: [0, 0.5] },
      { id: 'e2', description: '双手交替：右→左各一个八分音符', pattern: [0, 0.5], answer: [0, 0.5] },
    ],
  },
  {
    id: 2,
    name: '四个十六',
    beats: 1,
    description: '一拍内打四个十六分音符，感受更密集的律动',
    solfege: 'X X X X',
    strokes: ['↓', '↑', '↓', '↑'],
    notes: [
      { time: 0,    type: NOTE.SIXTEENTH, velocity: 0.9, label: 'X' },
      { time: 0.25, type: NOTE.SIXTEENTH, velocity: 0.7, label: 'X' },
      { time: 0.5,  type: NOTE.SIXTEENTH, velocity: 0.8, label: 'X' },
      { time: 0.75, type: NOTE.SIXTEENTH, velocity: 0.7, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '四击均匀：感受每个十六分音符间距相等', pattern: [0, 0.25, 0.5, 0.75], answer: [0, 0.25, 0.5, 0.75] },
      { id: 'e2', description: '慢速分解：先用慢速度打清楚再加速', pattern: [0, 0.25, 0.5, 0.75], answer: [0, 0.25, 0.5, 0.75] },
    ],
  },
  {
    id: 3,
    name: '前八后十六',
    beats: 1,
    description: '一个八分音符 + 两个十六分音符。前半拍一击，后半拍两击',
    solfege: 'X X X',
    strokes: ['↓', '↑', '↑'],
    notes: [
      { time: 0,    type: NOTE.EIGHTH,    velocity: 0.9, label: 'X' },
      { time: 0.5,  type: NOTE.SIXTEENTH, velocity: 0.8, label: 'X' },
      { time: 0.75, type: NOTE.SIXTEENTH, velocity: 0.7, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '注意前半拍较宽，后半拍两击紧凑', pattern: [0, 0.5, 0.75], answer: [0, 0.5, 0.75] },
    ],
  },
  {
    id: 4,
    name: '前十六后八',
    beats: 1,
    description: '两个十六分音符 + 一个八分音符。前半拍两击，后半拍一击',
    solfege: 'X X X',
    strokes: ['↓', '↑', '↓'],
    notes: [
      { time: 0,    type: NOTE.SIXTEENTH, velocity: 0.9, label: 'X' },
      { time: 0.25, type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
      { time: 0.5,  type: NOTE.EIGHTH,    velocity: 0.8, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '前两击紧，后一击宽，感受重心在后半拍', pattern: [0, 0.25, 0.5], answer: [0, 0.25, 0.5] },
    ],
  },
  {
    id: 5,
    name: '小切分',
    beats: 1,
    description: '十六分 + 八分 + 十六分，重音落在中间的八分音符，产生切分感',
    solfege: 'X X X',
    strokes: ['↓', '↑', '↑'],
    notes: [
      { time: 0,    type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
      { time: 0.25, type: NOTE.EIGHTH,    velocity: 0.9,  label: 'X' },  // 切分重音
      { time: 0.75, type: NOTE.SIXTEENTH, velocity: 0.7,  label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '强调中间的八分音符，感受切分感', pattern: [0, 0.25, 0.75], answer: [0, 0.25, 0.75] },
    ],
  },
  {
    id: 6,
    name: '三连音',
    beats: 1,
    description: '将一拍均分为三份，三次打击间距完全相等（三连音括号内）',
    solfege: 'X X X',
    strokes: ['△'],
    isTriplet: true,
    notes: [
      { time: 0,       type: NOTE.TRIPLET, velocity: 0.9,  label: 'X' },
      { time: 1/3,     type: NOTE.TRIPLET, velocity: 0.8,  label: 'X' },
      { time: 2/3,     type: NOTE.TRIPLET, velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '口念"哒哒哒"感受三连均分', pattern: [0, 1/3, 2/3], answer: [0, 1/3, 2/3] },
    ],
  },
  {
    id: 7,
    name: '小附点',
    beats: 1,
    description: '附点八分音符 + 十六分音符，节奏感鲜明，前长后短',
    solfege: 'X. X',
    strokes: ['↓', '↑'],
    notes: [
      { time: 0,    type: NOTE.DOTTED_EIGHTH, velocity: 0.9, label: 'X.' },
      { time: 0.75, type: NOTE.SIXTEENTH,     velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '附点拍比普通八分音符长1.5倍，后面十六分音符短促', pattern: [0, 0.75], answer: [0, 0.75] },
    ],
  },
  {
    id: 8,
    name: '后小附点',
    beats: 1,
    description: '十六分音符 + 附点八分音符，前短后长，与小附点相反',
    solfege: 'X X.',
    strokes: ['↓', '↑'],
    notes: [
      { time: 0,    type: NOTE.SIXTEENTH,     velocity: 0.8, label: 'X' },
      { time: 0.25, type: NOTE.DOTTED_EIGHTH, velocity: 0.9, label: 'X.' },
    ],
    exercises: [
      { id: 'e1', description: '前击短促，后击延伸，感受节奏的重心后移', pattern: [0, 0.25], answer: [0, 0.25] },
    ],
  },
  {
    id: 9,
    name: '大附点',
    beats: 2,
    description: '附点四分音符 + 八分音符，占两拍，前长后短',
    solfege: 'X.  X',
    strokes: ['↓', '↗'],
    notes: [
      { time: 0,   type: NOTE.DOTTED_QUARTER, velocity: 0.9, label: 'X.' },
      { time: 0.75, type: NOTE.EIGHTH,        velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '两拍内：前三个八分音符时长 + 后一个八分音符', pattern: [0, 0.75], answer: [0, 0.75] },
    ],
  },
  {
    id: 10,
    name: '后大附点',
    beats: 2,
    description: '八分音符 + 附点四分音符，占两拍，前短后长',
    solfege: 'X  X.',
    strokes: ['↓', '↑'],
    notes: [
      { time: 0,    type: NOTE.EIGHTH,        velocity: 0.8, label: 'X' },
      { time: 0.25, type: NOTE.DOTTED_QUARTER, velocity: 0.9, label: 'X.' },
    ],
    exercises: [
      { id: 'e1', description: '前击短促，后击延伸占三个八分音符长度', pattern: [0, 0.25], answer: [0, 0.25] },
    ],
  },
  {
    id: 11,
    name: '大附点十六',
    beats: 2,
    description: '附点四分音符 + 两个十六分音符，占两拍',
    solfege: 'X.  X X',
    strokes: ['↓', '↑', '↑'],
    notes: [
      { time: 0,    type: NOTE.DOTTED_QUARTER, velocity: 0.9, label: 'X.' },
      { time: 0.75, type: NOTE.SIXTEENTH,       velocity: 0.8, label: 'X' },
      { time: 0.875, type: NOTE.SIXTEENTH,      velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '长音之后紧接两个十六分，最后两击要快而准确', pattern: [0, 0.75, 0.875], answer: [0, 0.75, 0.875] },
    ],
  },
  {
    id: 12,
    name: '后大附点十六',
    beats: 2,
    description: '两个十六分音符 + 附点四分音符，占两拍',
    solfege: 'X X  X.',
    strokes: ['↓', '↑', '↓'],
    notes: [
      { time: 0,     type: NOTE.SIXTEENTH,       velocity: 0.85, label: 'X' },
      { time: 0.125, type: NOTE.SIXTEENTH,        velocity: 0.75, label: 'X' },
      { time: 0.25,  type: NOTE.DOTTED_QUARTER,  velocity: 0.9,  label: 'X.' },
    ],
    exercises: [
      { id: 'e1', description: '前两击密集，后面附点四分音符延伸', pattern: [0, 0.125, 0.25], answer: [0, 0.125, 0.25] },
    ],
  },
  {
    id: 13,
    name: '大切分',
    beats: 2,
    description: '八分音符 + 四分音符 + 八分音符，切分重音在中间四分音符，占两拍',
    solfege: 'X  X  X',
    strokes: ['↓', '↑', '↑'],
    notes: [
      { time: 0,    type: NOTE.EIGHTH,   velocity: 0.8, label: 'X' },
      { time: 0.25, type: NOTE.QUARTER,  velocity: 0.95, label: 'X' },
      { time: 0.75, type: NOTE.EIGHTH,   velocity: 0.8, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '中间四分音符为切分重音，左右均衡各一个短拍', pattern: [0, 0.25, 0.75], answer: [0, 0.25, 0.75] },
    ],
  },
  {
    id: 14,
    name: '八切十六',
    beats: 2,
    description: '八分音符 + 四分音符 + 两个十六分音符，占两拍',
    solfege: 'X  X  X X',
    strokes: ['↓', '↑', '↓', '↑'],
    notes: [
      { time: 0,     type: NOTE.EIGHTH,    velocity: 0.85, label: 'X' },
      { time: 0.25,  type: NOTE.QUARTER,   velocity: 0.9,  label: 'X' },
      { time: 0.75,  type: NOTE.SIXTEENTH, velocity: 0.8,  label: 'X' },
      { time: 0.875, type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '四分音符后紧接两个密集十六分，尾部速度练习', pattern: [0, 0.25, 0.75, 0.875], answer: [0, 0.25, 0.75, 0.875] },
    ],
  },
  {
    id: 15,
    name: '十六切八',
    beats: 2,
    description: '两个十六分音符 + 四分音符 + 八分音符，占两拍',
    solfege: 'X X  X  X',
    strokes: ['↓', '↑', '↓', '↑'],
    notes: [
      { time: 0,     type: NOTE.SIXTEENTH, velocity: 0.8,  label: 'X' },
      { time: 0.125, type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
      { time: 0.25,  type: NOTE.QUARTER,   velocity: 0.9,  label: 'X' },
      { time: 0.75,  type: NOTE.EIGHTH,    velocity: 0.8,  label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '从两个快速十六分起步，中间四分保持稳定', pattern: [0, 0.125, 0.25, 0.75], answer: [0, 0.125, 0.25, 0.75] },
    ],
  },
  {
    id: 16,
    name: '十六切十六',
    beats: 2,
    description: '两个十六分 + 四分音符 + 两个十六分，占两拍，综合练习',
    solfege: 'X X  X  X X',
    strokes: ['↓', '↑', '↓', '↑', '↑'],
    notes: [
      { time: 0,     type: NOTE.SIXTEENTH, velocity: 0.8,  label: 'X' },
      { time: 0.125, type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
      { time: 0.25,  type: NOTE.QUARTER,   velocity: 0.9,  label: 'X' },
      { time: 0.75,  type: NOTE.SIXTEENTH, velocity: 0.8,  label: 'X' },
      { time: 0.875, type: NOTE.SIXTEENTH, velocity: 0.75, label: 'X' },
    ],
    exercises: [
      { id: 'e1', description: '前后各两个十六分夹住一个四分音符，综合检验', pattern: [0, 0.125, 0.25, 0.75, 0.875], answer: [0, 0.125, 0.25, 0.75, 0.875] },
    ],
  },
]

// 按ID查找节奏型
export function getRhythm(id) {
  return rhythms.find(r => r.id === Number(id))
}

// 测验题（每个节奏型对应若干选择题）
export const quizQuestions = [
  {
    id: 1,
    rhythmId: 1,
    question: '二八节奏型在一拍内包含几个音符？',
    options: ['1个', '2个', '3个', '4个'],
    answer: 1,
    explanation: '二八节奏型由两个八分音符组成，在一拍内共两个音符，均匀分布在拍的前后两个半拍。',
  },
  {
    id: 2,
    rhythmId: 2,
    question: '四个十六节奏型中，每个十六分音符占一拍的？',
    options: ['1/2', '1/3', '1/4', '1/8'],
    answer: 2,
    explanation: '四分之一拍即1/4拍。四个十六分音符平均占据一拍，所以每个占1/4拍。',
  },
  {
    id: 3,
    rhythmId: 3,
    question: '前八后十六的节奏型，哪部分时值较长？',
    options: ['后半拍的两个十六', '前半拍的八分音符', '时值相同', '取决于速度'],
    answer: 1,
    explanation: '前半拍的八分音符占半拍，后半拍的两个十六分音符合计也是半拍。但单个八分音符比单个十六分音符长，所以前面的那一击时值更长。',
  },
  {
    id: 4,
    rhythmId: 5,
    question: '小切分节奏型的"切分感"来自于？',
    options: ['速度变化', '重音落在弱位', '音色变化', '节拍符号变化'],
    answer: 1,
    explanation: '切分节奏将重音落在原本的弱拍位置（这里是中间的八分音符），造成节奏重心的移动，产生律动感。',
  },
  {
    id: 5,
    rhythmId: 6,
    question: '三连音是将一拍均分为几份？',
    options: ['2份', '3份', '4份', '6份'],
    answer: 1,
    explanation: '三连音（Triplet）将一拍均等分为三份，每一份的长度是普通八分音符的2/3。',
  },
  {
    id: 6,
    rhythmId: 7,
    question: '附点八分音符的时值是普通八分音符的？',
    options: ['1倍', '1.5倍', '2倍', '0.5倍'],
    answer: 1,
    explanation: '附点使音符时值延长原来的一半，所以附点八分音符 = 八分音符 × 1.5。',
  },
  {
    id: 7,
    rhythmId: 9,
    question: '大附点节奏型（附点四分+八分）占几拍？',
    options: ['1拍', '1.5拍', '2拍', '3拍'],
    answer: 2,
    explanation: '附点四分音符 = 1.5拍，八分音符 = 0.5拍，合计 2拍。',
  },
  {
    id: 8,
    rhythmId: 13,
    question: '大切分节奏型由哪三个音符组成？',
    options: ['八分+八分+八分', '八分+四分+八分', '十六+八分+十六', '四分+四分+八分'],
    answer: 1,
    explanation: '大切分 = 八分音符 + 四分音符（切分重音）+ 八分音符，共2拍。',
  },
  {
    id: 9,
    rhythmId: 1,
    question: '练习二八节奏时，正确的划拍方式是？',
    options: ['只向下划', '下-上', '下-下-上', '上-下'],
    answer: 1,
    explanation: '二八节奏一拍内两击，第一击向下划拍（下行），第二击向上回划（上行），形成完整的一拍循环。',
  },
  {
    id: 10,
    rhythmId: 16,
    question: '十六切十六节奏型总共有几个音符？',
    options: ['4个', '5个', '6个', '8个'],
    answer: 1,
    explanation: '十六切十六 = 十六+十六+四分+十六+十六，共5个音符，占2拍。',
  },
]
