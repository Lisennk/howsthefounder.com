<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import { SECTIONS } from "../../shared/questions.js";
import { fetchStats } from "../lib/api.js";
import { FX } from "../lib/fx.js";

const emit = defineEmits(["done", "progress"]);

const answers = reactive({});
const idx = ref(0);
const revealed = ref(false);
const stats = ref({ total: 0, counts: {} });
let advanceTimer = null;

onMounted(() => {
  fetchStats()
    .then((s) => (stats.value = s))
    .catch(() => {});
  window.addEventListener("keydown", onKey);
});

onUnmounted(() => {
  clearTimeout(advanceTimer);
  window.removeEventListener("keydown", onKey);
});

// Flat list of steps, with the co-founder section collapsing behind its gate.
const steps = computed(() => {
  const out = [];
  for (const [sectionIdx, section] of SECTIONS.entries()) {
    const meta = { sectionTitle: section.title, part: sectionIdx + 1 };
    if (section.gate) {
      out.push({ ...section.gate, ...meta, isGate: true });
      if (answers[section.gate.id] === section.gate.skipWhen) continue;
    }
    for (const q of section.questions) out.push({ ...q, ...meta });
  }
  return out;
});

const step = computed(() => steps.value[idx.value]);
const isLast = computed(() => idx.value === steps.value.length - 1);
const progress = computed(() => (idx.value + (revealed.value ? 1 : 0.35)) / steps.value.length);

// Distribution of previous founders' answers for the current question.
const comparison = computed(() => {
  const q = step.value;
  const counts = stats.value.counts[q.id] ?? {};
  const priorTotal = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const mine = answers[q.id];
  const total = priorTotal + 1; // include this respondent
  const rows = q.options.map((option) => {
    const n = (counts[option] ?? 0) + (option === mine ? 1 : 0);
    return { option, pct: Math.round((n / total) * 100), mine: option === mine };
  });
  const same = rows.find((r) => r.mine)?.pct ?? 0;
  return { rows, total, priorTotal, same };
});

// The suicide question gets a support card and never auto-advances.
const showSupport = computed(
  () => step.value.sensitive && ["Yes", "I'd rather not say"].includes(answers[step.value.id])
);

function select(option) {
  clearTimeout(advanceTimer);
  answers[step.value.id] = option;
  revealed.value = true;
  emit("progress", currentAnswers());
  if (!step.value.sensitive) {
    advanceTimer = setTimeout(next, 2800);
  }
}

function next() {
  clearTimeout(advanceTimer);
  if (isLast.value) {
    finish();
    return;
  }
  idx.value += 1;
  revealed.value = answers[step.value.id] != null;
}

function back() {
  clearTimeout(advanceTimer);
  if (idx.value === 0) return;
  idx.value -= 1;
  revealed.value = answers[step.value.id] != null;
}

// Answers for currently visible steps only — this drops co-founder answers
// if the user went back and flipped the gate.
function currentAnswers() {
  const visible = {};
  for (const s of steps.value) {
    if (answers[s.id] != null) visible[s.id] = answers[s.id];
  }
  return visible;
}

function finish() {
  emit("done", currentAnswers());
}

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const numeric = Number(event.key);
  if (numeric >= 1 && numeric <= step.value.options.length) {
    select(step.value.options[numeric - 1]);
  } else if (event.key === "Enter" && revealed.value) {
    next();
  }
}
</script>

<template>
  <section class="screen screen--top quiz">
    <div class="progress" aria-hidden="true">
      <div class="progress__fill" :style="{ transform: `scaleX(${progress})` }"></div>
    </div>

    <header class="quiz__meta small">
      <span>{{ step.sectionTitle }}</span>
      <span>{{ idx + 1 }} / {{ steps.length }}</span>
    </header>

    <Transition name="q" mode="out-in" :css="FX">
      <div :key="step.id" class="quiz__body">
        <h2 class="quiz__question">{{ step.text }}</h2>

        <div class="options">
          <button
            v-for="(option, i) in step.options"
            :key="option"
            class="option"
            :class="{
              'option--picked': answers[step.id] === option,
              'option--dim': revealed && answers[step.id] !== option,
            }"
            @click="select(option)"
          >
            <span class="option__key small">{{ i + 1 }}</span>
            <span>{{ option }}</span>
          </button>
        </div>

        <div class="reveal" :class="{ 'reveal--open': revealed }">
          <div v-if="revealed" class="compare">
            <template v-if="comparison.priorTotal >= 4">
              <p class="compare__lead">
                <strong>{{ comparison.same }}%</strong> of
                {{ comparison.total.toLocaleString() }} founders answered the way you
                did.
              </p>
              <div class="compare__bars">
                <div v-for="row in comparison.rows" :key="row.option" class="bar">
                  <div class="bar__head">
                    <span class="bar__label" :class="{ 'bar__label--mine': row.mine }">
                      {{ row.option }}<span v-if="row.mine" class="bar__you"> — you</span>
                    </span>
                    <span class="bar__pct" :class="{ 'bar__pct--mine': row.mine }"
                      >{{ row.pct }}%</span
                    >
                  </div>
                  <div class="bar__track">
                    <div
                      class="bar__fill"
                      :class="{ 'bar__fill--mine': row.mine }"
                      :style="{ width: row.pct + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
            </template>
            <p v-else class="compare__lead compare__lead--early">
              You're one of the first {{ comparison.total }} founders to answer
              this one. The next one will see how you answered.
            </p>

            <div v-if="showSupport" class="support">
              <p>
                Thank you for answering that honestly — it's the hardest question
                here. It's also the one that shouldn't wait for a plan: if these
                thoughts are recent, talk to someone today. Call or text
                <strong>988</strong> (US), or find your local line at
                <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.
                The questionnaire will be here when you're done.
              </p>
            </div>

            <div class="quiz__nav">
              <button class="btn" @click="next">
                {{ isLast ? "See my plan" : "Next" }}
              </button>
              <div
                v-if="!step.sensitive && !isLast"
                :key="answers[step.id]"
                class="advance"
                aria-hidden="true"
              >
                <div class="advance__fill"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <footer class="quiz__foot">
      <button v-if="idx > 0" class="backlink small" @click="back">← Back</button>
    </footer>
  </section>
</template>

<style scoped>
.quiz {
  padding-top: 72px;
}

.progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--line);
  z-index: 10;
}

.progress__fill {
  height: 100%;
  background: var(--accent);
  transform-origin: left;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.quiz__meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
}

.quiz__question {
  font-size: clamp(26px, 4.8vw, 34px);
  font-weight: 500;
  line-height: 1.25;
  min-height: 3.6em;
  margin-bottom: 32px;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: left;
  font-family: var(--serif);
  font-size: 20px;
  color: var(--ink);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 15px 18px;
  cursor: pointer;
  animation: rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: border-color 0.2s ease, background 0.2s ease, opacity 0.35s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease;
}

.option:nth-child(2) {
  animation-delay: 0.05s;
}

.option:nth-child(3) {
  animation-delay: 0.1s;
}

.option:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(25, 23, 19, 0.06);
}

.option:active {
  transform: translateY(0) scale(0.99);
  transition-duration: 0.08s;
}

.option--picked {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.option--dim {
  opacity: 0.45;
}

.option__key {
  flex: none;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 6px;
  color: var(--muted);
}

.option--picked .option__key {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--paper);
}

.reveal {
  overflow: hidden;
  max-height: 0;
  opacity: 0;
  transition: max-height 0.5s ease, opacity 0.5s ease;
}

.reveal--open {
  max-height: 720px;
  opacity: 1;
}

.compare {
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
  animation: rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.compare__lead {
  font-size: 21px;
  color: var(--ink-soft);
}

.compare__lead strong {
  color: var(--accent-ink);
  font-weight: 600;
  font-size: 24px;
}

.compare__lead--early {
  font-style: italic;
}

.compare__bars {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 7px;
}

.bar__label {
  font-size: 18px;
  color: var(--ink-soft);
}

.bar__label--mine {
  color: var(--accent-ink);
  font-weight: 600;
}

.bar__you {
  font-style: italic;
  font-weight: 500;
}

.bar__track {
  height: 12px;
  background: var(--line);
  border-radius: 999px;
  overflow: hidden;
}

.bar__fill {
  height: 100%;
  background: #b9b2a1;
  border-radius: 999px;
  animation: bar-grow 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes bar-grow {
  from {
    width: 0;
  }
}

.bar:nth-child(2) .bar__fill {
  animation-delay: 0.1s;
}

.bar:nth-child(3) .bar__fill {
  animation-delay: 0.2s;
}

.bar__fill--mine {
  background: var(--accent);
}

.bar__pct {
  font-family: var(--mono);
  font-size: 15px;
  font-weight: 600;
  color: var(--muted);
}

.bar__pct--mine {
  color: var(--accent-ink);
}

.support {
  margin-top: 20px;
  padding: 16px 18px;
  border-radius: 12px;
  background: var(--warn-soft);
  border: 1px solid #e5c9bc;
  font-size: 18px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.support a {
  color: var(--warn);
}

.quiz__nav {
  margin-top: 24px;
  display: flex;
  align-items: center;
  gap: 18px;
}

.advance {
  flex: none;
  width: 72px;
  height: 3px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
}

.advance__fill {
  height: 100%;
  border-radius: 999px;
  background: var(--accent);
  transform-origin: left;
  animation: advance-fill 2.8s linear both;
}

@keyframes advance-fill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.quiz__foot {
  margin-top: 48px;
  min-height: 32px;
}

.backlink {
  appearance: none;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--muted);
  padding: 4px 0;
}

.backlink:hover {
  color: var(--ink);
}

.q-enter-active {
  transition: opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.q-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.q-enter-from {
  opacity: 0;
  transform: translateY(14px);
}

.q-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 480px) {
  .quiz__question {
    min-height: 0;
  }
}
</style>
