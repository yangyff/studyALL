/**
 * 使用 Web Speech API 播放日语发音
 */
export function speak(text, options = {}) {
  if (!window.speechSynthesis) {
    console.warn('浏览器不支持语音合成')
    return
  }

  // 取消当前正在播放的语音
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = options.rate || 0.8
  utterance.pitch = options.pitch || 1.0
  utterance.volume = options.volume || 1.0

  // 尝试选择日语语音
  const voices = window.speechSynthesis.getVoices()
  const japaneseVoice = voices.find(v => v.lang === 'ja-JP' || v.lang.startsWith('ja'))
  if (japaneseVoice) {
    utterance.voice = japaneseVoice
  }

  window.speechSynthesis.speak(utterance)
  return utterance
}

/**
 * 检查是否支持日语TTS
 */
export function checkTTSSupport() {
  return 'speechSynthesis' in window
}

/**
 * 获取可用的日语语音列表
 */
export function getJapaneseVoices() {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) {
      resolve(voices.filter(v => v.lang.startsWith('ja')))
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        resolve(window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('ja')))
      }
    }
  })
}
