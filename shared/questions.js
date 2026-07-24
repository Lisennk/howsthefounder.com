// Single source of truth for the questionnaire.
// Used by the frontend (rendering) and the API (validation, prompt building).

const YNS = ["Yes", "No", "Sometimes"];
const YNU = ["Yes", "No", "I'm not sure"];
const YNP = ["Yes", "No", "I'd rather not say"];
const YN = ["Yes", "No"];

export const SECTIONS = [
  {
    id: "hidden",
    title: "Keeping it hidden",
    questions: [
      { id: "q1", options: YNS, text: "In the past month, have you hidden a worry from the people around you because telling them would cost you something?" },
      { id: "q2", options: YNS, text: "Is there a gap between the confidence you show and the confidence you actually feel?" },
      { id: "q3", options: YNP, text: "Have you hidden the true state of your personal finances from your partner or family?" },
      { id: "q4", options: YNS, text: "Have you ever rounded things up — or just changed the subject — when family asked how the finances are going?" },
    ],
  },
  {
    id: "doubt",
    title: "Rejection, comparison, and self-doubt",
    questions: [
      { id: "q5", options: YNS, text: "When someone passes on you — an investor, a customer, a hire — does it feel personal, even when you know it isn't?" },
      { id: "q6", options: YNU, text: "Do you privately believe your success so far is mostly luck that will eventually be exposed?" },
      { id: "q7", options: YNU, text: "Do you sometimes feel like you've gotten further than you deserve?" },
      { id: "q8", options: YNS, text: "Does your mood noticeably drop after reading about another founder's success?" },
      { id: "q9", options: YNS, text: "Do you feel “behind” even when your own numbers are objectively improving?" },
    ],
  },
  {
    id: "identity",
    title: "You and the company",
    questions: [
      { id: "q10", options: YNU, reverse: true, text: "If your company died tomorrow, would you still know who you are?" },
      { id: "q11", options: YNS, text: "In the past month, could someone have predicted your mood on a given day just by looking at the company's metrics?" },
      { id: "q12", options: YNU, text: "When you imagine the day after your exit, does it leave you uneasy — or just blank?" },
      { id: "q13", options: YNS, text: "After good news — a raise, a big deal — do you feel more pressure and dread than satisfaction?" },
    ],
  },
  {
    id: "trapped",
    title: "Feeling trapped",
    questions: [
      { id: "q14", options: YNU, text: "If the company failed today, would your household face real financial hardship within six months?" },
      { id: "q15", options: YNS, text: "Have you privately wanted to stop, but kept going anyway?" },
      { id: "q16", options: YNU, text: "If you decided to shut down tomorrow, do you believe that would make you a bad person?" },
      { id: "q17", options: YNU, text: "Would shutting down feel less like a business decision and more like letting everyone down?" },
    ],
  },
  {
    id: "depletion",
    title: "Running on empty",
    questions: [
      { id: "q18", options: YNS, text: "Have you made important decisions while knowing you were too depleted to make them well?" },
      { id: "q19", options: YNU, reverse: true, text: "Can you remember the last time you spent a full, uninterrupted day on just one type of work?" },
      { id: "q20", options: YNS, text: "Does your typical day involve switching between so many roles that none of them gets your full attention?" },
      { id: "q21", options: YNS, text: "Do you ever need a drink, a joint, or a few hours of scrolling just to switch your brain off?" },
      { id: "q22", options: YNS, text: "Does an empty Sunday afternoon make you uncomfortable enough that you fill it with work?" },
    ],
  },
  {
    id: "body",
    title: "Rest and your body",
    questions: [
      { id: "q23", options: YNU, text: "In the past year, have you worked through an illness, a loss, or a personal crisis that most people would have taken time off for?" },
      { id: "q24", options: YNU, reverse: true, text: "Have you taken at least seven consecutive days fully off — no Slack, no email — in the past twelve months?" },
      { id: "q25", options: YNU, text: "Have you put off a doctor or dentist visit for more than six months because “there's no time”?" },
      { id: "q26", options: YNS, text: "Do you have recurring physical symptoms — headaches, gut issues, chest tightness — that you've never had checked?" },
    ],
  },
  {
    id: "numbness",
    title: "Numbness",
    questions: [
      { id: "q27", options: YNS, text: "Do some weeks blur together so much you couldn't say what actually happened in them?" },
      { id: "q28", options: YNS, text: "When something goes well, does the good feeling wear off faster than it should?" },
      { id: "q29", options: YNS, text: "Have hobbies or interests you used to love quietly gone dormant since you started?" },
    ],
  },
  {
    id: "hot",
    title: "Running hot",
    questions: [
      { id: "q30", options: YNU, text: "Have you had stretches where you needed almost no sleep, felt unstoppable, or made big commitments you later walked back?" },
      { id: "q31", options: YNS, text: "Do you sometimes feel your vision is so obviously right that people who disagree simply don't get it?" },
      { id: "q32", options: YNU, text: "Have you recently taken personal risks — with driving, money, or your health — that you would have avoided a few years ago?" },
    ],
  },
  {
    id: "history",
    title: "Your history and your traits",
    questions: [
      { id: "q33", options: YNU, text: "Before founding, did you ever go through a period of depression, unusually elevated energy, or attention problems?" },
      { id: "q34", options: YNS, text: "Do the traits that make you good at this — intensity, drive, appetite for risk — also show up in ways that hurt your sleep, your relationships, or your judgment?" },
      { id: "q35", options: YNU, text: "Has anyone close to you said they're worried you're “running hot” or “not yourself”?" },
    ],
  },
  {
    id: "people",
    title: "The people around you",
    questions: [
      { id: "q36", options: YNS, text: "Do you snap at people over small things more than you used to?" },
      { id: "q37", options: YNU, text: "Has the company ever made you break a promise to someone you care about?" },
      { id: "q38", options: YNS, text: "Do you assume the people around you have hidden agendas more often than you used to?" },
    ],
  },
  {
    id: "cofounder",
    title: "Your co-founder",
    gate: {
      id: "cof",
      options: YN,
      text: "Do you have a co-founder?",
      skipWhen: "No",
    },
    questions: [
      { id: "q39", options: YNU, text: "Are there important topics you and your co-founder have silently agreed not to discuss?" },
      { id: "q40", options: YNU, text: "Do you trust your co-founder less than you did a year ago?" },
      { id: "q41", options: YNS, text: "Are there things you'd say about the company to a stranger that you wouldn't say to your co-founder?" },
      { id: "q42", options: YNS, text: "Have you delayed a hard call mainly to avoid the guilt, rather than for business reasons?" },
    ],
  },
  {
    id: "direct",
    title: "Mental health, directly",
    questions: [
      { id: "q43", options: YNP, text: "Have you experienced depression in the past year?" },
      { id: "q44", options: YNP, sensitive: true, text: "Have you had thoughts of suicide in the past year?" },
    ],
  },
  {
    id: "honesty",
    title: "One last thing",
    questions: [
      { id: "q45", options: YN, text: "Did you answer any of these questions less than honestly?" },
    ],
  },
];

// Flat map of every answerable question (gates included), keyed by id.
export const QUESTION_INDEX = (() => {
  const index = {};
  for (const section of SECTIONS) {
    if (section.gate) index[section.gate.id] = { ...section.gate, section: section.title, gateFor: section.id };
    for (const q of section.questions) index[q.id] = { ...q, section: section.title };
  }
  return index;
})();

export function isValidAnswerSet(answers) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return false;
  const entries = Object.entries(answers);
  if (entries.length === 0 || entries.length > Object.keys(QUESTION_INDEX).length) return false;
  return entries.every(([id, value]) => {
    const q = QUESTION_INDEX[id];
    return q && q.options.includes(value);
  });
}
