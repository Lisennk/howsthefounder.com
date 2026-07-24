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
      <p class="kicker">Your plan is being written</p>
      <h1>Opus 4.8 is reading<br />your answers.</h1>

      <div class="prose">
        <p>
          All forty-five of them, as one picture. Not a score — a read: what
          your specific pattern of answers says, and what to do about it today,
          this week, and over the next ninety days.
        </p>
      </div>

      <div class="promise">
        <p class="promise__head">Written for performance. Not preaching.</p>
        <p class="promise__body">
          The model is under strict instructions: no wellness clichés, no “be
          gentle with yourself,” no moralizing. Every recommendation has to
          argue from output — sharper decisions, faster execution, a founder
          who lasts. If it can't make the performance case, it doesn't make the
          list.
        </p>
      </div>

      <div class="gen__status">
        <span class="pulse" aria-hidden="true">❋</span>
        <Transition name="q" mode="out-in">
          <span :key="lineIdx" class="gen__line">{{ LINES[lineIdx] }}</span>
        </Transition>
      </div>
      <p class="small gen__hint">Usually under a minute. Don't close the tab.</p>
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
.promise {
  margin-top: 32px;
  padding: 22px 24px;
  border-radius: 14px;
  background: var(--accent-ink);
  color: var(--paper);
}

.promise__head {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a8c0ae;
}

.promise__body {
  margin-top: 10px;
  font-size: 18.5px;
  line-height: 1.5;
  color: #e6ece7;
}

.gen__status {
  margin-top: 40px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.pulse {
  font-size: 26px;
  line-height: 1;
  color: var(--accent);
  animation: spin 7s linear infinite, breathe 2.4s ease-in-out infinite;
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

.gen__line {
  font-size: 19px;
  font-style: italic;
  color: var(--ink-soft);
}

.gen__hint {
  margin-top: 14px;
  padding-left: 40px;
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
