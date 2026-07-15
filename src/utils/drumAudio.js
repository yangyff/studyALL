// 架子鼓音效合成 — 使用 Web Audio API 合成真实鼓声

let audioCtx = null

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  // 如果 context 被挂起则恢复
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

// 合成底鼓（Kick Drum）
function playKick(time, velocity = 0.9) {
  const ctx = getCtx()
  const t = time || ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.frequency.setValueAtTime(150, t)
  osc.frequency.exponentialRampToValueAtTime(0.01, t + 0.5)

  gain.gain.setValueAtTime(velocity, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5)

  osc.start(t)
  osc.stop(t + 0.5)
}

// 合成小鼓（Snare Drum）
function playSnare(time, velocity = 0.8) {
  const ctx = getCtx()
  const t = time || ctx.currentTime

  // 噪音层
  const bufferSize = ctx.sampleRate * 0.2
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const noiseSource = ctx.createBufferSource()
  noiseSource.buffer = buffer

  const noiseFilter = ctx.createBiquadFilter()
  noiseFilter.type = 'highpass'
  noiseFilter.frequency.value = 1000

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(velocity * 0.7, t)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)

  noiseSource.connect(noiseFilter)
  noiseFilter.connect(noiseGain)
  noiseGain.connect(ctx.destination)

  // 音调层
  const osc = ctx.createOscillator()
  const oscGain = ctx.createGain()
  osc.frequency.value = 200
  oscGain.gain.setValueAtTime(velocity * 0.5, t)
  oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
  osc.connect(oscGain)
  oscGain.connect(ctx.destination)

  noiseSource.start(t)
  noiseSource.stop(t + 0.2)
  osc.start(t)
  osc.stop(t + 0.1)
}

// 合成踩镲（Hi-Hat）—— 默认打击音
function playHiHat(time, velocity = 0.7, open = false) {
  const ctx = getCtx()
  const t = time || ctx.currentTime

  const bufferSize = ctx.sampleRate * (open ? 0.4 : 0.08)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 7000

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(velocity, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.4 : 0.08))

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  source.start(t)
  source.stop(t + (open ? 0.4 : 0.08))
}

// 合成镲片（Crash/Ride）
function playCymbal(time, velocity = 0.6) {
  const ctx = getCtx()
  const t = time || ctx.currentTime

  const bufferSize = ctx.sampleRate * 1.5
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 5000
  filter.Q.value = 0.5

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(velocity, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  source.start(t)
  source.stop(t + 1.5)
}

// 主打击函数：根据类型播放对应鼓声
// type: 'kick' | 'snare' | 'hihat' | 'cymbal' | 'hit'（默认踩镲）
export function playDrumHit(type = 'hihat', atTime = null, velocity = 0.8) {
  const ctx = getCtx()
  const t = atTime !== null ? atTime : ctx.currentTime

  switch (type) {
    case 'kick':   return playKick(t, velocity)
    case 'snare':  return playSnare(t, velocity)
    case 'cymbal': return playCymbal(t, velocity)
    case 'hihat':
    case 'hit':
    default:
      return playHiHat(t, velocity)
  }
}

// 按照节奏型的 notes 数组播放完整节奏
// rhythm: { notes: [{time, velocity}], beats }
// bpm: 每分钟拍数
// onBeat: 每次击打时的回调 (noteIndex) => void
export function playRhythm(rhythm, bpm = 80, onBeat = null) {
  const ctx = getCtx()
  const secPerBeat = 60 / bpm
  const totalBeats = rhythm.beats
  const totalDuration = secPerBeat * totalBeats

  const startTime = ctx.currentTime + 0.05

  rhythm.notes.forEach((note, idx) => {
    const t = startTime + note.time * totalDuration
    playHiHat(t, note.velocity)

    if (onBeat) {
      const delay = (t - ctx.currentTime) * 1000
      setTimeout(() => onBeat(idx), delay)
    }
  })

  return totalDuration // 返回总播放时长（秒）
}

// 循环播放节奏型
// 返回 stop 函数
export function loopRhythm(rhythm, bpm = 80, onBeat = null) {
  const secPerBeat = 60 / bpm
  const totalDuration = secPerBeat * rhythm.beats
  let stopped = false
  let timeoutId = null

  function scheduleNext() {
    if (stopped) return
    const duration = playRhythm(rhythm, bpm, onBeat)
    timeoutId = setTimeout(() => {
      if (!stopped) scheduleNext()
    }, duration * 1000 - 20) // 提前20ms调度下一轮
  }

  scheduleNext()

  return function stop() {
    stopped = true
    if (timeoutId) clearTimeout(timeoutId)
  }
}

// 检查 Web Audio API 支持
export function isAudioSupported() {
  return typeof window !== 'undefined' &&
    !!(window.AudioContext || window.webkitAudioContext)
}

// 恢复音频上下文（用户交互后调用）
export function resumeAudio() {
  if (audioCtx && audioCtx.state === 'suspended') {
    return audioCtx.resume()
  }
  return Promise.resolve()
}
