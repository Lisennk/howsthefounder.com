<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  plan: { type: Object, required: true },
  answers: { type: Object, required: true },
});

defineEmits(["restart"]);

const GITHUB_URL = "https://github.com/Lisennk/howsthefounder.com";

const copied = ref(false);
async function copyShare() {
  const line = props.plan.share_line;
  const text = line ? `“${line}”\n\n${window.location.origin}` : window.location.origin;
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2200);
  } catch {
    // Clipboard unavailable — the URL is in the address bar anyway.
  }
}

const readoutParagraphs = computed(() =>
  props.plan.readout.split(/\n\s*\n/).filter((p) => p.trim())
);

const showCrisisCard = computed(() => props.plan.risk?.level === "urgent");

let riseIndex = 0;
function rise() {
  riseIndex += 1;
  return { animationDelay: `${Math.min(riseIndex * 90, 900)}ms` };
}
</script>

<template>
  <section class="screen screen--top results">
    <p class="kicker rise" :style="rise()">Your readout</p>

    <div v-if="showCrisisCard" class="crisis rise" :style="rise()">
      <p>
        <strong>Before the plan:</strong> you said you've had thoughts of suicide
        this year. That one isn't a performance question, and it shouldn't wait
        for a quarterly roadmap. Call or text <strong>988</strong> (US), or find
        your local line at
        <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.
        Talking to a professional this week is the single most important item on
        this page.
      </p>
    </div>

    <div class="prose readout">
      <p v-for="(p, i) in readoutParagraphs" :key="i" class="rise" :style="rise()">{{ p }}</p>
    </div>

    <div class="patterns">
      <article
        v-for="pattern in plan.patterns"
        :key="pattern.title"
        class="pattern rise"
        :style="rise()"
      >
        <h3>{{ pattern.title }}</h3>
        <p>{{ pattern.insight }}</p>
      </article>
    </div>

    <div v-if="plan.one_thing" class="onething rise" :style="rise()">
      <p class="kicker onething__kicker">If you only do one thing</p>
      <p class="onething__action">{{ plan.one_thing.action }}</p>
      <p class="onething__why">{{ plan.one_thing.why }}</p>
    </div>

    <div class="plan">
      <div class="plan__block rise" :style="rise()">
        <h2 class="plan__heading"><span class="kicker plan__kicker">Today</span></h2>
        <article v-for="item in plan.today" :key="item.action" class="action">
          <p class="action__what">{{ item.action }}</p>
          <p class="action__why">{{ item.why }}</p>
          <p class="small action__time">{{ item.time }}</p>
        </article>
      </div>

      <div class="plan__block rise" :style="rise()">
        <h2 class="plan__heading"><span class="kicker plan__kicker">This week</span></h2>
        <article v-for="item in plan.this_week" :key="item.action" class="action">
          <p class="action__what">{{ item.action }}</p>
          <p class="action__why">{{ item.why }}</p>
        </article>
      </div>

      <div class="plan__block rise" :style="rise()">
        <h2 class="plan__heading"><span class="kicker plan__kicker">The next three months</span></h2>
        <article v-for="item in plan.three_months" :key="item.action" class="action">
          <p class="action__what">{{ item.action }}</p>
          <p class="action__why">{{ item.outcome }}</p>
        </article>
      </div>
    </div>

    <blockquote class="bet rise" :style="rise()">
      {{ plan.the_bet }}
    </blockquote>

    <div v-if="plan.share_line" class="sharecard rise" :style="rise()">
      <p class="kicker sharecard__kicker">Pass it on</p>
      <p class="sharecard__line">“{{ plan.share_line }}”</p>
      <p class="sharecard__note">
        Written from your answers, safe to post — it says something true about
        founders, not about you. Send this to a founder you respect. Not
        because they seem off; because every founder who answers makes the
        comparison truer for the next one.
      </p>
      <button class="btn sharecard__btn" @click="copyShare">
        {{ copied ? "Copied ✓" : "Copy the line + link" }}
      </button>
    </div>

    <footer class="foot rise" :style="rise()">
      <div class="foot__row">
        <button class="btn btn--ghost" @click="$emit('restart')">Start over</button>
        <a class="small foot__gh" :href="GITHUB_URL" target="_blank" rel="noopener"
          >Open source on GitHub ↗</a
        >
      </div>
      <p class="small foot__disclaimer">
        Written by Claude Opus 4.8 from your answers. Not therapy, not a
        diagnosis, not medical advice — but possibly a good place to start.
      </p>
    </footer>
  </section>
</template>

<style scoped>
.results {
  padding-bottom: 80px;
}

.crisis {
  margin-bottom: 36px;
  padding: 22px 24px;
  border-radius: 12px;
  background: var(--warn-soft);
  border: 1px solid #e5c9bc;
  font-size: 18px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.crisis a {
  color: var(--warn);
}

.readout p {
  font-size: 22px;
  line-height: 1.68;
  color: var(--ink);
}

.patterns {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.pattern {
  padding: 24px 26px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 14px;
}

.pattern h3 {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 10px;
}

.pattern p {
  font-size: 19.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

.onething {
  margin-top: 44px;
  padding: 26px 26px 24px;
  border: 2px solid var(--accent);
  border-radius: 16px;
  background: var(--accent-soft);
}

.onething__kicker {
  margin-bottom: 14px;
}

.onething__action {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.42;
}

.onething__why {
  margin-top: 12px;
  font-size: 19.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

.plan {
  margin-top: 56px;
  display: flex;
  flex-direction: column;
  gap: 56px;
}

.plan__heading {
  margin-bottom: 4px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.plan__kicker {
  margin-bottom: 0;
  font-size: 14px;
}

.action {
  padding: 24px 0;
  border-bottom: 1px solid var(--line);
}

.action:last-child {
  border-bottom: none;
}

.action__what {
  font-size: 21.5px;
  font-weight: 600;
  line-height: 1.45;
}

.action__why {
  margin-top: 10px;
  font-size: 19.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

.action__time {
  margin-top: 12px;
  color: var(--accent-ink);
}

.bet {
  margin-top: 64px;
  padding: 30px 28px;
  border-left: 3px solid var(--accent);
  background: var(--panel);
  border-radius: 0 14px 14px 0;
  font-size: 22px;
  font-style: italic;
  line-height: 1.62;
  color: var(--ink);
}

.foot {
  margin-top: 64px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.sharecard {
  margin-top: 40px;
  padding: 28px 26px;
  background: var(--accent-ink);
  border-radius: 16px;
  color: var(--paper);
}

.sharecard__kicker {
  color: #a8c0ae;
  margin-bottom: 16px;
}

.sharecard__line {
  font-size: 24px;
  font-style: italic;
  line-height: 1.4;
}

.sharecard__note {
  margin-top: 16px;
  font-size: 17.5px;
  line-height: 1.6;
  color: #c9d6cc;
}

.sharecard__btn {
  margin-top: 22px;
  background: var(--paper);
  border-color: var(--paper);
  color: var(--accent-ink);
}

.sharecard__btn:hover {
  background: #fff;
  border-color: #fff;
  color: var(--accent-ink);
}

.foot__row {
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.foot__gh {
  color: var(--muted);
  text-decoration: none;
  border-bottom: 1px solid var(--line);
}

.foot__gh:hover {
  color: var(--accent-ink);
  border-color: var(--accent-ink);
}

.foot__disclaimer {
  margin-top: 24px;
  color: #a39d90;
}
</style>
