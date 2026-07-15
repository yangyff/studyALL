<template>
  <div ref="container" class="single-note-icon"></div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { Renderer, Stave, StaveNote, Dot, Beam, Tuplet, Formatter, Voice } from 'vexflow'

const props = defineProps({
  type: { type: String, required: true },
  active: { type: Boolean, default: false },
})

const container = ref(null)

function vexDuration(type) {
  switch (type) {
    case 'quarter':         return 'q'
    case 'eighth':          return '8'
    case 'sixteenth':       return '16'
    case 'dotted_eighth':   return '8d'
    case 'dotted_quarter':  return 'qd'
    case 'triplet':         return '8'
    default:                return 'q'
  }
}

function render() {
  if (!container.value) return
  container.value.innerHTML = ''

  const W = 80
  const H = 110
  const staveX = 2
  const staveY = 20
  const staveWidth = W - 4

  const r = new Renderer(container.value, Renderer.Backends.SVG)
  r.resize(W, H)
  const ctx = r.getContext()

  // Draw a minimal one-line percussion stave (just a single staff line)
  const stave = new Stave(staveX, staveY, staveWidth)
  stave.setContext(ctx).draw()

  const dur = vexDuration(props.type)
  const note = new StaveNote({ keys: ['b/4'], duration: dur, stem_direction: 1 })

  if (props.type === 'dotted_eighth' || props.type === 'dotted_quarter') {
    Dot.buildAndAttach([note])
  }

  const color = props.active ? '#f97316' : '#1e3a5f'
  note.setStyle({ fillStyle: color, strokeStyle: color })

  const voice = new Voice({ num_beats: 1, beat_value: 4 })
  voice.setStrict(false)
  voice.addTickables([note])

  new Formatter().joinVoices([voice]).format([voice], staveWidth - 20)
  voice.draw(ctx, stave)

  // For eighth/sixteenth draw standalone flag (not a beam); for triplet add "3"
  if (props.type === 'eighth' || props.type === 'sixteenth') {
    // VexFlow already draws standalone flags on unbeamed notes — nothing extra needed
  }
  if (props.type === 'triplet') {
    const tuplet = new Tuplet([note], { num_notes: 3, notes_occupied: 2 })
    tuplet.setContext(ctx).draw()
  }

  // Tint the SVG paths to match active color
  if (props.active) {
    container.value.querySelectorAll('path, rect, ellipse, circle, line').forEach(el => {
      if (!el.style.fill || el.style.fill === 'black' || el.getAttribute('fill') === '#000000') {
        el.style.fill = '#f97316'
      }
      if (!el.style.stroke || el.style.stroke === 'black' || el.getAttribute('stroke') === '#000000') {
        el.style.stroke = '#f97316'
      }
    })
  }
}

onMounted(() => nextTick(render))
watch(() => [props.type, props.active], () => nextTick(render))
</script>

<style scoped>
.single-note-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
.single-note-icon :deep(svg) {
  display: block;
  width: 80px;
  height: 110px;
}
</style>
