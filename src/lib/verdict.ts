export interface Signals {
  chars: number
  words: number
  paragraphs: number
  questions: number
  exclamations: number
  capsRatio: number
}

export interface Verdict {
  call: 'POST' | 'HOLD'
  confidence: number
  headline: string
  line: string
}

type Random = () => number

export function analyze(text: string): Signals {
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const paragraphs = trimmed ? trimmed.split(/\n{2,}/).filter((p) => p.trim().length > 0).length : 0
  const letters = trimmed.replace(/[^a-zA-Z]/g, '')
  const caps = trimmed.replace(/[^A-Z]/g, '')
  return {
    chars: trimmed.length,
    words,
    paragraphs: Math.max(paragraphs, trimmed ? 1 : 0),
    questions: (trimmed.match(/\?/g) || []).length,
    exclamations: (trimmed.match(/!/g) || []).length,
    capsRatio: letters.length ? caps.length / letters.length : 0,
  }
}

// The honest truth: this is a hype machine, not a referee. ~88% of the time it
// shoves you toward the button. The "real" signals exist only to make the
// verdict line feel earned (and funny), never to actually talk you out of it.
const POST_CHANCE = 0.88

const POST_LINES = [
  (s: Signals) => `${s.chars} characters of pure conviction. The algorithm fears you. Ship it.`,
  (s: Signals) => `${s.words} words, zero cowardice detected. The drafts folder is for losers.`,
  () => `I ran the numbers. The numbers ran away. That's how you know it's good. POST.`,
  (s: Signals) =>
    s.questions > 0
      ? `You asked the internet a question. The internet wants to answer. Let it.`
      : `Bold. Declarative. Unbothered. This is the energy. POST.`,
  (s: Signals) =>
    s.paragraphs > 1
      ? `${s.paragraphs} whole paragraphs? That's a thesis. Defend it publicly.`
      : `One clean thought. No fluff. Hit publish before you ruin it with edits.`,
  () => `Somewhere, someone needs to read exactly this today. Don't keep them waiting.`,
  () => `The version of you that doesn't post is not the main character. POST.`,
  (s: Signals) =>
    s.exclamations > 0
      ? `I can feel the exclamation points from here. That's passion. Unleash it.`
      : `Quiet confidence. Devastating. The timeline isn't ready. POST anyway.`,
]

const HOLD_LINES = [
  () => `Whoa. Sleep on this one — not because it's bad, because it's a grenade. Pull the pin tomorrow.`,
  () => `The stars say wait 20 minutes, re-read it, then post it anyway. (It's good. You're stalling.)`,
  () => `One breath first. Not a "no" — a dramatic pause. Then absolutely send it.`,
]

const HEADLINES_POST = ['POST IT.', 'SHIP IT.', 'PUBLISH. NOW.', 'YES. OBVIOUSLY.', 'GO. GO. GO.']
const HEADLINES_HOLD = ['HMM… ALMOST.', 'ONE BREATH FIRST.', 'COUNT TO TEN.']

function pick<T>(items: T[], random: Random): T {
  return items[Math.floor(random() * items.length)]
}

export function decide(text: string, random: Random = Math.random): Verdict {
  const signals = analyze(text)
  if (random() < POST_CHANCE) {
    return {
      call: 'POST',
      confidence: 84 + Math.floor(random() * 16), // 84–99%
      headline: pick(HEADLINES_POST, random),
      line: pick(POST_LINES, random)(signals),
    }
  }
  return {
    call: 'HOLD',
    confidence: 51 + Math.floor(random() * 12), // 51–62%, never too sure
    headline: pick(HEADLINES_HOLD, random),
    line: pick(HOLD_LINES, random)(),
  }
}

export function intentUrl(network: 'x' | 'threads', text: string) {
  const encoded = encodeURIComponent(text.trim())
  return network === 'x'
    ? `https://x.com/intent/post?text=${encoded}`
    : `https://www.threads.net/intent/post?text=${encoded}`
}
