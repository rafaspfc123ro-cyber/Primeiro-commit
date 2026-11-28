<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { formatCurrency } from '../utils/formatters'

const props = withDefaults(
  defineProps<{
    value: number
    duration?: number
    showSign?: boolean
  }>(),
  {
    duration: 600,
    showSign: false,
  }
)

const displayValue = ref(props.value)
const isPulsing = ref(false)
const pulseDirection = ref<'up' | 'down'>('up')
let animationFrameId: number | null = null

function easeOutExpo(x: number): number {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

function animateValue(start: number, end: number, duration: number) {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }

  // Trigger pulse effect
  pulseDirection.value = end >= start ? 'up' : 'down'
  isPulsing.value = true
  setTimeout(() => {
    isPulsing.value = false
  }, 700)

  const startTime = performance.now()

  function step(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const easedProgress = easeOutExpo(progress)

    displayValue.value = start + (end - start) * easedProgress

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(step)
    } else {
      displayValue.value = end
      animationFrameId = null
    }
  }

  animationFrameId = requestAnimationFrame(step)
}

watch(
  () => props.value,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      animateValue(oldVal ?? 0, newVal, props.duration)
    }
  }
)

onMounted(() => {
  // Start from 0 to initial value for entrance effect
  displayValue.value = 0
  animateValue(0, props.value, props.duration + 200)
})
</script>

<template>
  <span
    class="animated-value"
    :class="[
      isPulsing ? (pulseDirection === 'up' ? 'pulse-up' : 'pulse-down') : '',
    ]"
  >
    {{ formatCurrency(displayValue) }}
  </span>
</template>

<style scoped>
.animated-value {
  display: inline-block;
  font-variant-numeric: tabular-nums;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
  will-change: transform;
}

.pulse-up {
  animation: popUp 0.65s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pulse-down {
  animation: popDown 0.65s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes popUp {
  0% {
    transform: scale(1);
  }
  35% {
    transform: scale(1.08);
    filter: drop-shadow(0 2px 8px rgba(16, 185, 129, 0.4));
  }
  100% {
    transform: scale(1);
    filter: none;
  }
}

@keyframes popDown {
  0% {
    transform: scale(1);
  }
  35% {
    transform: scale(1.08);
    filter: drop-shadow(0 2px 8px rgba(239, 68, 68, 0.4));
  }
  100% {
    transform: scale(1);
    filter: none;
  }
}
</style>
