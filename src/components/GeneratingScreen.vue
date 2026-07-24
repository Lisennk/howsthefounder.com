<script setup>
import { onMounted, onUnmounted, ref } from "vue";

defineProps({ error: { type: String, default: null } });
defineEmits(["retry"]);

const LINES = [
  "Reading your answers…",
  "Looking for the patterns you'd rather not have…",
  "Working out today, this week, and the next ninety days…",
  "Nearly done. Good plans take a minute.",
];

const lineIdx = ref(0);
let timer = null;

onMounted(() => {
  timer = setInterval(() => {
    lineIdx.value = Math.min(lineIdx.value + 1, LINES.length - 1);
  }, 11000);
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <section class="screen gen">
    <template v-if="!error">
      <div class="pulse" aria-hidden="true">❋</div>
      <h2 class="gen__title">Opus 4.8 is reading your answers.</h2>
      <Transition name="q" mode="out-in">
        <p :key="lineIdx" class="gen__line">{{ LINES[lineIdx] }}</p>
      </Transition>
      <p class="small gen__hint">
        Written for performance, not preaching.<br />
        Usually under a minute — don't close the tab.
      </p>
    </template>

    <template v-else>
      <p class="kicker">Something broke</p>
      <h2>Your plan didn't make it through.</h2>
      <p class="prose gen__error">{{ error }}</p>
      <div class="gen__cta">
        <button class="btn" @click="$emit('retry')">Try again</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.gen {
  align-items: center;
  text-align: center;
}

.pulse {
  font-size: 44px;
  color: var(--accent);
  animation: spin 7s linear infinite, breathe 2.4s ease-in-out infinite;
  margin-bottom: 30px;
}

@keyframes spin {
  to {
    rotate: 360deg;
  }
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}

.gen__title {
  font-size: 27px;
  font-weight: 500;
  margin-bottom: 14px;
}

.gen__line {
  font-size: 20px;
  font-style: italic;
  color: var(--ink-soft);
  max-width: 420px;
}

.gen__hint {
  margin-top: 36px;
  line-height: 1.7;
}

.gen__error {
  color: var(--muted);
  margin-top: 8px;
}

.gen__cta {
  margin-top: 28px;
}

.q-enter-active,
.q-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.q-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.q-leave-to {
  opacity: 0;
}
</style>
