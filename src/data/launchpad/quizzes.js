// LaunchPad X 测试题数据

export const quizzes = {
  // 第1章：认识 Launchpad X
  1: [
    {
      id: 'q1_1',
      type: 'single',
      question: 'Launchpad X 的主按键区有多少个 RGB 按键？',
      options: ['32个', '48个', '64个', '81个'],
      answer: 2,
      explanation: 'Launchpad X 拥有 8×8 = 64 个 RGB 背光按键，这是其核心操作区域。',
    },
    {
      id: 'q1_2',
      type: 'single',
      question: 'Launchpad X 使用哪种接口连接电脑？',
      options: ['USB-A', 'USB-B', 'USB-C', 'Lightning'],
      answer: 2,
      explanation: 'Launchpad X 使用 USB-C 接口连接电脑，通过 USB 供电，无需额外电源。',
    },
    {
      id: 'q1_3',
      type: 'judge',
      question: 'Launchpad X 在 macOS 和 Windows 上都需要安装额外的驱动程序才能使用。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: 'Launchpad X 是即插即用设备，macOS 和 Windows 均无需安装额外驱动。但建议安装 Novation Components 软件用于固件更新。',
    },
    {
      id: 'q1_4',
      type: 'single',
      question: 'Launchpad X 是由哪家公司生产的？',
      options: ['Akai', 'Native Instruments', 'Novation', 'Arturia'],
      answer: 2,
      explanation: 'Launchpad X 是由英国音乐设备制造商 Novation 推出的 MIDI 控制器。',
    },
    {
      id: 'q1_5',
      type: 'single',
      question: 'Launchpad X 的 RGB 按键最多可以发出多少种颜色？',
      options: ['256种', '65536种', '1600万种', '无限种'],
      answer: 2,
      explanation: 'Launchpad X 的 RGB 按键支持 24 位色彩，可以发出多达 1600 万种颜色。',
    },
  ],

  // 第2章：四种模式详解
  2: [
    {
      id: 'q2_1',
      type: 'single',
      question: '在 Session 模式下，绿色按键代表什么状态？',
      options: ['Clip 已录制，等待触发', 'Clip 正在播放', '正在录制新 Clip', '该格子为空'],
      answer: 1,
      explanation: '在 Session 模式下，绿色表示 Clip 正在播放，黄色表示已录制等待触发，红色表示正在录制。',
    },
    {
      id: 'q2_2',
      type: 'single',
      question: 'Note 模式中，哪种子模式只显示特定音阶的音符，不会弹错音？',
      options: ['Chromatic 模式', 'Scale 模式', 'Drum 模式', 'Custom 模式'],
      answer: 1,
      explanation: 'Scale（音阶）模式只显示特定音阶的音符，所有按键都在调内，适合初学者和即兴演奏。',
    },
    {
      id: 'q2_3',
      type: 'judge',
      question: 'Custom 模式下，每个按键的 MIDI 信号是固定的，无法自定义。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: 'Custom 模式允许完全自定义每个按键的 MIDI 信号，包括音符、CC 信号、颜色和行为方式。',
    },
    {
      id: 'q2_4',
      type: 'single',
      question: 'Programmer 模式主要面向哪类用户？',
      options: ['初学者', '普通 DJ', '开发者和高级用户', '儿童'],
      answer: 2,
      explanation: 'Programmer 模式是为开发者和高级用户设计的，提供对设备的完全控制权，支持 MIDI 和 SysEx 消息。',
    },
    {
      id: 'q2_5',
      type: 'single',
      question: '在 Programmer 模式下，左下角按键的 MIDI 音符号是多少？',
      options: ['0', '1', '11', '21'],
      answer: 2,
      explanation: '在 Programmer 模式下，按键的 MIDI 音符号从左下角的 11 开始，按行递增，右上角为 99。',
    },
    {
      id: 'q2_6',
      type: 'single',
      question: 'Note 模式中，Drum 模式适合用来做什么？',
      options: ['演奏旋律', '演奏和弦', '制作节拍和鼓点', '控制效果器'],
      answer: 2,
      explanation: 'Drum（鼓机）模式将按键映射为鼓机的各个打击乐器，适合制作节拍和鼓点。',
    },
  ],

  // 第3章：配合 Ableton Live
  3: [
    {
      id: 'q3_1',
      type: 'single',
      question: 'Ableton Live 中，与 Launchpad X 配合最紧密的视图是？',
      options: ['Arrangement View', 'Session View', 'Detail View', 'Browser View'],
      answer: 1,
      explanation: 'Session View（会话视图）与 Launchpad X 完美对应，其行列结构与 Launchpad 的按键网格一一对应。',
    },
    {
      id: 'q3_2',
      type: 'single',
      question: '在 Ableton Live 中，"Scene"（场景）指的是什么？',
      options: ['一个音频文件', '一个 MIDI 轨道', 'Session View 中的一行 Clip', '一个效果器'],
      answer: 2,
      explanation: 'Scene（场景）是 Session View 中的一行，点击场景按钮可以同时触发该行所有 Clip。',
    },
    {
      id: 'q3_3',
      type: 'judge',
      question: 'Launchpad X 按键的颜色会自动同步 Ableton Live 中 Clip 的颜色。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确！Launchpad X 会自动同步 Live 中 Clip 的颜色，你在 Live 中设置的颜色会直接反映在 Launchpad 的按键上。',
    },
    {
      id: 'q3_4',
      type: 'single',
      question: '触发量化（Launch Quantization）设置为"1 Bar"意味着什么？',
      options: ['立即触发 Clip', '在下一个小节开始时触发', '在下半拍开始时触发', '延迟2小节触发'],
      answer: 1,
      explanation: '触发量化设置为"1 Bar"表示 Clip 会在下一个小节开始时触发，这是最常用的设置，可以保持节拍的整齐。',
    },
    {
      id: 'q3_5',
      type: 'single',
      question: '当 Live 中的 Clip 数量超过 8×8 时，如何在 Launchpad X 上导航？',
      options: ['无法导航，只能看到前64个', '使用顶部的方向键移动视图窗口', '使用右侧按键滚动', '需要在电脑上操作'],
      answer: 1,
      explanation: '可以使用 Launchpad X 顶部的方向键来移动视图窗口，就像在 Live 的 Session View 中滚动一样。',
    },
  ],

  // 第4章：DJ 实战技巧
  4: [
    {
      id: 'q4_1',
      type: 'single',
      question: '在专业 DJ 的颜色编码规范中，绿色通常代表什么类型的 Clip？',
      options: ['主旋律', '副歌', '鼓机/节拍', '效果音'],
      answer: 2,
      explanation: '在常见的颜色编码规范中，绿色通常用于鼓机/节拍（Drums）类型的 Clip，方便在演出时快速识别。',
    },
    {
      id: 'q4_2',
      type: 'single',
      question: '"逐步替换"（Gradual Replacement）技巧的正确顺序是？',
      options: ['先切换旋律，再切换贝斯，最后切换鼓机', '先切换鼓机，再切换贝斯，最后切换旋律', '同时切换所有轨道', '先切换贝斯，再切换旋律，最后切换鼓机'],
      answer: 1,
      explanation: '逐步替换技巧的顺序是：先切换鼓机，再切换贝斯，最后切换旋律。这种方式过渡更平滑，适合 House 和 Techno 风格。',
    },
    {
      id: 'q4_3',
      type: 'judge',
      question: 'Loop 录制时，在 Clip 循环播放过程中可以继续叠加新的内容（Overdub）。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确！叠加录制（Overdub）允许在 Clip 循环播放时继续叠加新内容，就像洋葱一样一层一层地构建音乐。',
    },
    {
      id: 'q4_4',
      type: 'single',
      question: '在现场演出中，如果出现技术问题，首要任务是什么？',
      options: ['立即停止演出', '保持冷静，确保节拍不断', '向观众道歉', '重启电脑'],
      answer: 1,
      explanation: '如果出现技术问题，首要任务是保持冷静，确保节拍不断，然后再处理具体问题。节拍的连续性是现场演出的生命线。',
    },
  ],
}

// 总测试题（从各章抽取15题）
export const finalQuiz = [
  quizzes[1][0], // q1_1
  quizzes[1][2], // q1_3
  quizzes[1][4], // q1_5
  quizzes[2][0], // q2_1
  quizzes[2][1], // q2_2
  quizzes[2][3], // q2_4
  quizzes[2][5], // q2_6
  quizzes[3][0], // q3_1
  quizzes[3][1], // q3_2
  quizzes[3][2], // q3_3
  quizzes[3][4], // q3_5
  quizzes[4][0], // q4_1
  quizzes[4][1], // q4_2
  quizzes[4][2], // q4_3
  quizzes[4][3], // q4_4
]

export function getQuizByChapter(chapterId) {
  if (chapterId === 0) return finalQuiz
  return quizzes[chapterId] || []
}
