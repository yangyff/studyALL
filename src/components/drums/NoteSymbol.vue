<template>
  <div class="note-symbol" :class="[`note-${type}`, { active }]" :style="{ fontSize: size + 'px', color: active ? '#f97316' : color }">
    <!-- 主音符字符 -->
    <span class="note-char">{{ noteChar }}</span>
    <!-- 附点 -->
    <span class="note-dot" v-if="isDotted">·</span>
    <!-- 三连音数字 -->
    <span class="note-triplet-num" v-if="type === 'triplet'">3</span>
    <!-- 十六分音符第二根梁线（♬已包含，用于独立十六分时强调） -->
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: { type: String, required: true },
  size: { type: Number, default: 40 },
  active: { type: Boolean, default: false },
  color: { type: String, default: '#1e3a5f' },
})

const noteChar = computed(() => {
  switch (props.type) {
    case 'quarter':        return '♩'  // U+2669
    case 'eighth':         return '♪'  // U+266A
    case 'sixteenth':      return '♬'  // U+266C  两根梁线
    case 'dotted_eighth':  return '♪'
    case 'dotted_quarter': return '♩'
    case 'triplet':        return '♪'
    default:               return '♩'
  }
})

const isDotted = computed(() =>
  props.type === 'dotted_eighth' || props.type === 'dotted_quarter'
)
</script>

<style scoped>
.note-symbol {
  display: inline-flex;
  align-items: flex-start;
  gap: 2px;
  line-height: 1;
  transition: all 0.12s;
  position: relative;
  font-family: 'Segoe UI Symbol', 'Apple Symbols', 'Noto Music', serif;
}
.note-symbol.active {
  filter: drop-shadow(0 0 5px rgba(249, 115, 22, 0.6));
  transform: translateY(-3px) scale(1.15);
}
.note-char {
  display: block;
  line-height: 1;
}
.note-dot {
  font-size: 0.6em;
  font-weight: 900;
  margin-top: 0.15em;
  line-height: 1;
}
.note-triplet-num {
  position: absolute;
  top: -0.45em;
  right: -0.5em;
  font-size: 0.42em;
  font-weight: 800;
  font-family: sans-serif;
}
</style>
