<script setup>
import { ref } from "vue";

defineEmits(["begin"]);

const GITHUB_URL = "https://github.com/Lisennk/howsthefounder.com";

const optOut = ref(false);
</script>

<template>
  <section class="screen">
    <p class="kicker">Before you start</p>
    <h1>What happens to your answers</h1>

    <div class="prose">
      <p>
        Nothing here identifies you — no email, no account, no tracking. Your
        answers are stored as a bare set of yes/no responses with nothing
        attached, which is what powers the comparisons. They go to the model
        once, to write your plan, and never into training. And you don't have
        to take our word for any of it:
        <a class="gh" :href="GITHUB_URL" target="_blank" rel="noopener"
          >the code is open source</a
        >. Rather leave nothing behind at all?
      </p>
    </div>

    <label class="optout" :class="{ 'optout--on': optOut }">
      <input v-model="optOut" type="checkbox" />
      <span class="optout__box" aria-hidden="true"></span>
      <span class="optout__text">
        Don't store my answers — not even anonymously.
        <span class="small optout__sub"
          >You'll still get your plan; your answers just won't be counted in the
          comparisons.</span
        >
      </span>
    </label>

    <div class="cta">
      <button class="btn" @click="$emit('begin', optOut)">I understand — begin</button>
    </div>
  </section>
</template>

<style scoped>
.gh {
  color: var(--accent-ink);
  text-decoration: none;
  border-bottom: 1px solid var(--accent);
}

.gh:hover {
  color: var(--accent);
}

.optout {
  margin-top: 28px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 18px 20px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel);
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.optout--on {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.optout input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.optout__box {
  flex: none;
  width: 20px;
  height: 20px;
  margin-top: 3px;
  border: 1.5px solid var(--muted);
  border-radius: 6px;
  position: relative;
  transition: all 0.2s ease;
}

.optout--on .optout__box {
  background: var(--accent);
  border-color: var(--accent);
}

.optout--on .optout__box::after {
  content: "";
  position: absolute;
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid var(--paper);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.optout__text {
  font-size: 19px;
  line-height: 1.45;
}

.optout__sub {
  display: block;
  margin-top: 6px;
}

.cta {
  margin-top: 28px;
}
</style>
