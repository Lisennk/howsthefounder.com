<script setup>
import { ref } from "vue";
import { FX } from "../lib/fx.js";

defineEmits(["next"]);

const GITHUB_URL = "https://github.com/Lisennk/howsthefounder.com";

const step = ref(1);
</script>

<template>
  <section class="screen">
    <Transition name="intro" mode="out-in" :css="FX">
      <div v-if="step === 1" key="hook">
        <p class="kicker">An anonymous check-in for founders</p>
        <h1>How are you, <em>actually?</em></h1>

        <div class="prose intro-prose">
          <p>
            Every founder has two answers to “how's it going?” — the one for
            investors, and the true one. This is a seven-minute anonymous
            questionnaire about the true one.
          </p>
          <p>
            It isn't for struggling founders. It's for founders, period — the
            ones doing fine turn out to have the most surprising answers. And
            if someone sent you this, it isn't a hint. Passing it on is just
            what people do when they finish.
          </p>
        </div>

        <div class="cta">
          <button class="btn" @click="step = 2">Continue</button>
          <span class="small">45 questions · ~7 min · no email, no signup</span>
        </div>

        <footer class="foot small">
          <a :href="GITHUB_URL" target="_blank" rel="noopener">Open source on GitHub ↗</a>
          <span>Not therapy, not medical advice.</span>
        </footer>
      </div>

      <div v-else key="how">
        <p class="kicker">What you get</p>
        <h1>Seven minutes.<br />Zero pep talk.</h1>

        <ol class="how">
          <li>
            <span class="how__num">01</span>
            <p>
              Forty-five yes-or-no questions about the operator, not the
              company. The kind nobody asks at board meetings.
            </p>
          </li>
          <li>
            <span class="how__num">02</span>
            <p>
              After each answer, you see how founders before you answered the
              same question — including ones who look like they're doing fine.
              You're not being scored. You're being located.
            </p>
          </li>
          <li>
            <span class="how__num">03</span>
            <p>
              At the end, a plan for today, this week, and the next ninety
              days — written by Claude Opus 4.8, and built on the only
              argument that actually works on founders: performance. Not “go
              to therapy and calm down.”
            </p>
          </li>
        </ol>

        <div class="cta">
          <button class="btn" @click="$emit('next')">Start</button>
          <button class="backlink small" @click="step = 1">← Back</button>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.intro-prose p {
  font-size: 22px;
  line-height: 1.55;
}

.how {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 26px;
  margin-top: 8px;
}

.how li {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.how__num {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  padding-top: 7px;
}

.how p {
  font-size: 21px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.cta {
  margin-top: 44px;
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}

.foot {
  margin-top: 48px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.foot a {
  color: var(--muted);
  text-decoration: none;
  border-bottom: 1px solid var(--line);
}

.foot a:hover {
  color: var(--accent-ink);
  border-color: var(--accent-ink);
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

.intro-enter-active,
.intro-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.intro-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.intro-leave-to {
  opacity: 0;
}

@media (max-width: 480px) {
  .intro-prose p,
  .how p {
    font-size: 19px;
  }
}
</style>
