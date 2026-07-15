<template>
  <div ref="container" class="vex-notation"></div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { Renderer, Stave, StaveNote, Beam, Dot, Tuplet, Formatter, Voice } from 'vexflow'
import { getRhythm } from '../../data/drums/rhythms.js'

const props = defineProps({
  rhythmId: { type: Number, required: true },
  activeNote: { type: Number, default: -1 },
})

const container = ref(null)
let renderer = null

// Map our note types to VexFlow duration strings
function vexDuration(type) {
  switch (type) {
    case 'quarter':         return 'q'
    case 'eighth':          return '8'
    case 'sixteenth':       return '16'
    case 'dotted_eighth':   return '8d'
    case 'dotted_quarter':  return 'qd'
    case 'triplet':         return '8'   // triplet eighths
    default:                return 'q'
  }
}

function render() {
  if (!container.value) return
  container.value.innerHTML = ''

  const rhythm = getRhythm(props.rhythmId)
  if (!rhythm) return

  const isTriplet = !!rhythm.isTriplet
  const noteCount = rhythm.notes.length

  // Sizing
  const staveX = 16
  const staveY = 10
  const noteWidth = 52
  const minWidth = 200
  const staveWidth = Math.max(minWidth, noteCount * noteWidth + 80)
  const totalWidth = staveWidth + staveX + 20
  const totalHeight = 130

  renderer = new Renderer(container.value, Renderer.Backends.SVG)
  renderer.resize(totalWidth, totalHeight)
  const context = renderer.getContext()
  context.setFont('Arial', 10)

  const stave = new Stave(staveX, staveY, staveWidth)
  stave.addClef('percussion')
  // Time signature based on beats
  stave.addTimeSignature(rhythm.beats === 2 ? '2/4' : '1/4')
  stave.setContext(context).draw()

  // Build VexFlow notes (all on B4 = middle line for percussion)
  const vexNotes = rhythm.notes.map((n, i) => {
    const dur = vexDuration(n.type)
    const sn = new StaveNote({
      keys: ['b/4'],
      duration: dur,
      stem_direction: 1,  // stem up
    })
    // Add dot for dotted notes
    if (n.type === 'dotted_eighth' || n.type === 'dotted_quarter') {
      Dot.buildAndAttach([sn])
    }
    // Highlight active note
    if (props.activeNote === i) {
      sn.setStyle({ fillStyle: '#f97316', strokeStyle: '#f97316' })
    }
    return sn
  })

  // Build beams: auto-beam all non-dotted, non-quarter groups
  const beamableNotes = vexNotes.filter((_, i) => {
    const type = rhythm.notes[i].type
    return type === 'eighth' || type === 'sixteenth' || type === 'triplet'
  })

  let beams = []
  if (isTriplet) {
    // For triplet, beam all three and add tuplet bracket
    if (beamableNotes.length === 3) {
      beams.push(new Beam(beamableNotes))
    }
  } else {
    // Auto-beam using VexFlow's built-in algorithm
    beams = Beam.generateBeams(vexNotes)
  }

  // Build tuplet for triplet
  let tuplet = null
  if (isTriplet) {
    tuplet = new Tuplet(vexNotes, { num_notes: 3, notes_occupied: 2 })
  }

  // Voice and format
  const voice = new Voice({ num_beats: rhythm.beats === 2 ? 2 : 1, beat_value: 4 })
  voice.setStrict(false)
  voice.addTickables(vexNotes)

  new Formatter().joinVoices([voice]).format([voice], staveWidth - 60)

  voice.draw(context, stave)
  beams.forEach(b => b.setContext(context).draw())
  if (tuplet) tuplet.setContext(context).draw()
}

onMounted(() => { nextTick(render) })
onUnmounted(() => { renderer = null })

watch(() => props.rhythmId, () => nextTick(render))
watch(() => props.activeNote, () => nextTick(render))
</script>

<style scoped>
.vex-notation {
  width: 100%;
  overflow-x: auto;
}
.vex-notation :deep(svg) {
  display: block;
  height: 130px;
  width: auto;
  min-width: 100%;
}
/* Percussion clef and barline styling */
.vex-notation :deep(.vf-notehead path),
.vex-notation :deep(.vf-notehead rect) {
  transition: fill 0.1s, stroke 0.1s;
}
</style>
