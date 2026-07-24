<script setup>
import { ref } from "vue";
import IntroScreen from "./components/IntroScreen.vue";
import PrivacyScreen from "./components/PrivacyScreen.vue";
import QuestionnaireScreen from "./components/QuestionnaireScreen.vue";
import GeneratingScreen from "./components/GeneratingScreen.vue";
import ResultsScreen from "./components/ResultsScreen.vue";
import { submitAnswers, generatePlan } from "./lib/api.js";
import { FX } from "./lib/fx.js";

const phase = ref("intro"); // intro → privacy → questionnaire → generating → results

// Dev hook: /?preview renders the results page with a bundled sample plan,
// so the end of the experience can be designed without a live generation.
if (new URLSearchParams(window.location.search).has("preview")) {
  import("./fixtures/sample-plan.json").then((mod) => {
    plan.value = mod.default;
    phase.value = "results";
  });
}
const optOut = ref(false);
const answers = ref({});
const plan = ref(null);
const error = ref(null);

// One random id per run groups the incremental saves into a single anonymous
// response row. Saves are chained so upserts can't land out of order.
let responseId = null;
let saveQueue = Promise.resolve();

function saveProgress(partialAnswers) {
  if (optOut.value || !responseId) return;
  // Best-effort: never block or break the flow on storage.
  saveQueue = saveQueue
    .then(() => submitAnswers(responseId, partialAnswers))
    .catch(() => {});
}

function startQuestionnaire(dontStore) {
  optOut.value = dontStore;
  responseId = crypto.randomUUID();
  phase.value = "questionnaire";
  window.scrollTo(0, 0);
}

async function finishQuestionnaire(finalAnswers) {
  answers.value = finalAnswers;
  phase.value = "generating";
  error.value = null;
  window.scrollTo(0, 0);

  saveProgress(finalAnswers);

  try {
    const result = await generatePlan(finalAnswers);
    plan.value = result.plan;
    phase.value = "results";
    window.scrollTo(0, 0);
  } catch (err) {
    error.value = err.message;
  }
}

function retry() {
  finishQuestionnaire(answers.value);
}

function restart() {
  phase.value = "intro";
  answers.value = {};
  plan.value = null;
  error.value = null;
  window.scrollTo(0, 0);
}
</script>

<template>
  <div class="shell">
    <div class="phase-wrap">
      <Transition name="phase" :css="FX">
        <IntroScreen v-if="phase === 'intro'" @next="phase = 'privacy'" />
        <PrivacyScreen v-else-if="phase === 'privacy'" @begin="startQuestionnaire" />
        <QuestionnaireScreen
          v-else-if="phase === 'questionnaire'"
          @progress="saveProgress"
          @done="finishQuestionnaire"
        />
        <GeneratingScreen
          v-else-if="phase === 'generating'"
          :error="error"
          @retry="retry"
        />
        <ResultsScreen
          v-else-if="phase === 'results'"
          :plan="plan"
          :answers="answers"
          @restart="restart"
        />
      </Transition>
    </div>
  </div>
</template>
