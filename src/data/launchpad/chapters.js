// LaunchPad X 课程章节数据

export const chapters = [
  {
    id: 1,
    title: '认识 Launchpad X',
    description: '了解 Launchpad X 的硬件外观、按键布局和基本连接方式',
    duration: '约15分钟',
    icon: '🎹',
    color: '#8b5cf6',
    sections: [
      {
        id: 'intro',
        title: 'Launchpad X 是什么？',
        content: `Launchpad X 是 Novation 推出的一款专业 MIDI 控制器，专为配合 Ableton Live 使用而设计。它拥有 64 个 RGB 背光按键，可以发出多达 1600 万种颜色，是 DJ 和音乐制作人的利器。

Launchpad X 的核心功能：
• **触发 Clip**：在 Ableton Live 的 Session View 中，每个按键对应一个音频/MIDI 片段
• **控制场景**：一键切换整行 Clip，实现无缝过渡
• **演奏音符**：在 Note 模式下，按键变成乐器键盘
• **自定义控制**：在 Custom 模式下，自由分配 MIDI 信号`,
        type: 'text',
      },
      {
        id: 'hardware',
        title: '硬件外观介绍',
        content: `Launchpad X 的物理布局非常直观：

**顶部功能键（8个）**
位于设备顶部，用于场景启动、模式切换等功能。在 Session 模式下，这些按键对应 Ableton Live 中的 8 个场景（Scene）。

**右侧功能键（8个）**
位于设备右侧，用于行操作。在 Session 模式下，点击可以启动整行 Clip。

**8×8 主按键区（64个）**
这是 Launchpad X 的核心区域，64 个 RGB 按键可以发出各种颜色的光。每个按键都支持力度感应（Velocity Sensitive），按下力度不同，发出的 MIDI 信号强度也不同。

**USB-C 接口**
位于设备顶部，用于连接电脑。Launchpad X 通过 USB 供电，无需额外电源。`,
        type: 'text',
      },
      {
        id: 'simulator-intro',
        title: '互动演示：认识按键',
        content: '点击下方模拟器的任意按键，了解该按键的功能说明。',
        type: 'simulator',
        simulatorMode: 'intro',
      },
      {
        id: 'connection',
        title: '连接方式',
        content: `**连接步骤：**

1. 使用 USB-C 数据线连接 Launchpad X 和电脑
2. 打开 Ableton Live（需要 Live 10 或更高版本）
3. 在 Live 的偏好设置中，确认 Launchpad X 已被识别
4. Live 会自动加载 Launchpad X 的控制脚本

**驱动说明：**
Launchpad X 是即插即用设备，macOS 和 Windows 均无需安装额外驱动。但建议安装 Novation 的 Components 软件，用于固件更新和自定义设置。

**注意事项：**
• 使用高质量 USB-C 数据线，避免供电不稳
• 如果 Live 无法识别，尝试重新插拔或重启 Live`,
        type: 'text',
      },
    ],
  },
  {
    id: 2,
    title: '四种模式详解',
    description: '深入了解 Session、Note、Custom、Programmer 四种工作模式',
    duration: '约20分钟',
    icon: '🎛️',
    color: '#06b6d4',
    sections: [
      {
        id: 'session-mode',
        title: 'Session 模式',
        content: `Session 模式是 Launchpad X 最常用的模式，与 Ableton Live 的 Session View 完美对应。

**按键颜色含义：**
• 🟢 **绿色**：Clip 正在播放
• 🟡 **黄色**：Clip 已录制，等待触发
• 🔴 **红色**：正在录制新 Clip
• ⬛ **暗色**：该格子为空，没有 Clip

**操作方式：**
• 单击按键：触发对应的 Clip
• 右侧按键：启动整行（Scene）
• 顶部按键：停止对应列的播放

**使用技巧：**
在 Session 模式下，你可以像 DJ 一样，通过点击不同的 Clip 来混合音乐，实现实时的音乐创作和表演。`,
        type: 'text',
      },
      {
        id: 'note-mode',
        title: 'Note 模式',
        content: `Note 模式将 Launchpad X 变成一个乐器演奏界面，有三种子模式：

**Chromatic（半音阶）模式**
按键按照半音阶排列，类似钢琴键盘但以网格形式呈现。适合演奏旋律和和弦。

**Scale（音阶）模式**
只显示特定音阶的音符，所有按键都在调内，不会弹错音。适合初学者和即兴演奏。

**Drum（鼓机）模式**
将按键映射为鼓机的各个打击乐器，适合制作节拍和鼓点。

**力度感应：**
Note 模式下，按键的力度感应非常重要。轻按发出弱音，重按发出强音，可以演奏出富有表情的音乐。`,
        type: 'text',
      },
      {
        id: 'custom-mode',
        title: 'Custom 模式',
        content: `Custom 模式允许你完全自定义每个按键的 MIDI 信号，是最灵活的模式。

**可自定义的内容：**
• 每个按键发送的 MIDI 音符或 CC 信号
• 按键的颜色（静态或动态）
• 按键的行为（触发/切换/门控）

**使用场景：**
• 控制 DAW 中的特定参数（音量、效果器等）
• 触发采样器中的样本
• 控制灯光设备（配合 MIDI 灯光软件）

**设置方法：**
通过 Novation Components 软件，可以图形化地配置每个按键的功能，并保存为不同的预设。`,
        type: 'text',
      },
      {
        id: 'programmer-mode',
        title: 'Programmer 模式',
        content: `Programmer 模式是为开发者和高级用户设计的模式，提供对设备的完全控制权。

**特点：**
• 所有按键直接发送 MIDI 信号，不经过任何处理
• 可以通过 MIDI 信号控制每个按键的 LED 颜色
• 支持 SysEx 消息进行高级配置

**应用场景：**
• 开发自定义控制脚本
• 与 Max for Live 设备配合使用
• 创建视觉艺术装置
• 编写自动化表演脚本

**MIDI 映射：**
在 Programmer 模式下，按键的 MIDI 音符号从左下角的 11 开始，按行递增，右上角为 99。`,
        type: 'text',
      },
      {
        id: 'simulator-modes',
        title: '互动演示：切换模式',
        content: '点击下方的模式按钮，观察模拟器按键颜色的变化。',
        type: 'simulator',
        simulatorMode: 'modes',
      },
    ],
  },
  {
    id: 3,
    title: '配合 Ableton Live',
    description: '学习如何将 Launchpad X 与 Ableton Live 结合使用',
    duration: '约25分钟',
    icon: '🎚️',
    color: '#ec4899',
    sections: [
      {
        id: 'ableton-intro',
        title: 'Ableton Live 界面介绍',
        content: `Ableton Live 是世界上最流行的 DAW（数字音频工作站）之一，特别适合现场表演和电子音乐制作。

**两种视图：**

**Session View（会话视图）**
这是与 Launchpad X 配合最紧密的视图。界面由行（Scene）和列（Track）组成，每个格子可以放置一个 Clip（音频或 MIDI 片段）。

**Arrangement View（编排视图）**
传统的时间轴视图，用于录制和编辑完整的曲目。

**关键概念：**
• **Track（轨道）**：每列是一个轨道，可以是音频轨、MIDI 轨或 Return 轨
• **Clip（片段）**：每个格子中的音乐片段，可以循环播放
• **Scene（场景）**：每行是一个场景，点击场景按钮可以同时触发该行所有 Clip`,
        type: 'text',
      },
      {
        id: 'session-view',
        title: 'Session View 与 Launchpad 的对应关系',
        content: `Launchpad X 的 8×8 按键网格与 Ableton Live 的 Session View 完美对应：

**对应关系：**
• Launchpad 的每一列 = Live 中的一个 Track（轨道）
• Launchpad 的每一行 = Live 中的一个 Scene（场景）
• 每个按键 = 对应位置的 Clip

**导航：**
当 Live 中的 Clip 数量超过 8×8 时，可以使用 Launchpad 顶部的方向键来移动视图窗口，就像在 Live 的 Session View 中滚动一样。

**颜色同步：**
Launchpad X 会自动同步 Live 中 Clip 的颜色。你在 Live 中给 Clip 设置的颜色，会直接反映在 Launchpad 的按键上。`,
        type: 'text',
      },
      {
        id: 'clip-trigger',
        title: 'Clip 触发技巧',
        content: `掌握 Clip 触发技巧是使用 Launchpad X 进行现场表演的关键。

**基本触发：**
点击按键即可触发对应的 Clip。Clip 会在当前小节结束后开始播放（根据 Live 的量化设置）。

**量化设置：**
在 Live 的偏好设置中，可以调整触发量化（Launch Quantization）：
• **1 Bar**：在下一个小节开始时触发（最常用）
• **1/2 Bar**：在下半拍开始时触发
• **None**：立即触发

**停止 Clip：**
• 点击正在播放的 Clip 按键：停止该 Clip
• 点击右侧的 Scene 按键：触发整行 Clip
• 双击 Stop 按键：停止所有 Clip

**过渡技巧：**
在当前 Scene 播放时，提前准备好下一个 Scene，然后一键切换，实现无缝过渡。`,
        type: 'text',
      },
      {
        id: 'simulator-session',
        title: '互动演示：模拟 Session View',
        content: '点击下方模拟器的按键，体验 Clip 触发的感觉。',
        type: 'simulator',
        simulatorMode: 'session',
      },
    ],
  },
  {
    id: 4,
    title: 'DJ 实战技巧',
    description: '学习专业 DJ 使用 Launchpad X 的实战技巧和表演流程',
    duration: '约20分钟',
    icon: '🎧',
    color: '#10b981',
    sections: [
      {
        id: 'color-coding',
        title: '颜色编码规范',
        content: `专业 DJ 通常会为不同类型的 Clip 设置统一的颜色，方便在昏暗的演出环境中快速识别。

**推荐颜色方案：**

🔴 **红色** - 主旋律/主歌（Verse）
🟠 **橙色** - 副歌（Chorus）
🟡 **黄色** - 过渡段（Bridge/Fill）
🟢 **绿色** - 鼓机/节拍（Drums）
🔵 **蓝色** - 贝斯线（Bass）
🟣 **紫色** - 和弦/氛围（Chords/Pads）
⚪ **白色** - 效果音/采样（FX/Samples）

**建立自己的颜色系统：**
颜色方案没有绝对标准，重要的是保持一致性。建立自己的颜色规范后，在演出时就能凭直觉操作，不需要思考。`,
        type: 'text',
      },
      {
        id: 'beat-switching',
        title: '节拍切换技巧',
        content: `节拍切换是 DJ 表演中最基本也最重要的技能之一。

**基本原则：**
在正确的时间点切换，保持节拍的连贯性。通常在小节的第一拍（Downbeat）进行切换。

**常用技巧：**

**1. 场景切换（Scene Launch）**
一键触发整行 Clip，所有轨道同时切换。适合大段落的转换，如从主歌切换到副歌。

**2. 逐步替换（Gradual Replacement）**
先切换鼓机，再切换贝斯，最后切换旋律。这种方式过渡更平滑，适合 House 和 Techno 风格。

**3. 即兴触发（Improvised Triggering）**
根据现场气氛，随机触发不同的 Clip 组合，创造独特的音乐时刻。

**练习方法：**
先在家里用节拍器练习，确保每次切换都在正确的拍点上。`,
        type: 'text',
      },
      {
        id: 'loop-recording',
        title: 'Loop 录制',
        content: `Loop 录制是 Launchpad X 配合 Ableton Live 的强大功能，可以实时录制并循环播放。

**录制步骤：**
1. 在 Live 中准备一个空的 MIDI 轨道
2. 连接 MIDI 键盘或其他乐器
3. 点击空的 Clip 格子开始录制
4. 演奏你想要循环的内容
5. 再次点击停止录制，Clip 自动开始循环

**叠加录制（Overdub）：**
在 Clip 循环播放时，可以继续叠加新的内容，就像洋葱一样一层一层地构建音乐。

**实时效果：**
在 Loop 播放时，可以用 Launchpad X 的 Custom 模式控制效果器参数，实时改变音色。`,
        type: 'text',
      },
      {
        id: 'performance-flow',
        title: '现场演出流程',
        content: `一个完整的 Launchpad X 现场演出通常包含以下几个阶段：

**演出前准备：**
• 整理好所有 Clip，按照演出顺序排列
• 为每种类型的 Clip 设置统一颜色
• 测试所有 Clip 的触发和过渡
• 准备备用方案（如果某个 Clip 出问题）

**演出开始（Intro）：**
从简单的节拍开始，逐步加入更多元素，让观众慢慢进入状态。

**高潮部分（Peak）：**
触发最有能量的 Clip 组合，配合灯光效果，将演出推向高潮。

**结尾（Outro）：**
逐步减少元素，最后只剩下简单的节拍，然后淡出。

**应急处理：**
如果出现技术问题，保持冷静，先确保节拍不断，然后再处理问题。`,
        type: 'text',
      },
      {
        id: 'simulator-dj',
        title: '互动演示：模拟 DJ 演出',
        content: '体验一个简单的 DJ 演出场景，点击不同颜色的按键触发不同的音乐元素。',
        type: 'simulator',
        simulatorMode: 'dj',
      },
    ],
  },
]

export function getChapter(id) {
  return chapters.find(c => c.id === Number(id))
}

export function getNextChapter(id) {
  const idx = chapters.findIndex(c => c.id === Number(id))
  return idx < chapters.length - 1 ? chapters[idx + 1] : null
}

export function getPrevChapter(id) {
  const idx = chapters.findIndex(c => c.id === Number(id))
  return idx > 0 ? chapters[idx - 1] : null
}
