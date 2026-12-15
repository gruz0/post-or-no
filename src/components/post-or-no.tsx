import { Gauge, Pencil, Quote, RefreshCw, Rocket, Send, Share2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { APP_URL, SERVICES_URL } from '../lib/site'
import { analyze, decide, intentUrl, type Verdict } from '../lib/verdict'

// Pure theater. Each stage is a fake "analysis" step to keep people on the
// page for ~4 seconds while the suspense builds.
const STAGES = [
  'READING YOUR POST…',
  'GAUGING YOUR COURAGE…',
  'SCANNING THE TIMELINE…',
  'CALCULATING VIRALITY…',
  'SUMMONING A VERDICT…',
]
const THINK_MS = 4000

// Cap input so a published post isn't truncated by the platform (Threads = 500,
// X free = 280). 500 keeps it safe for the more generous of the two.
const MAX_CHARS = 500

// ── Acid Lime Brutalism palette ──────────────────────────────────────────
// Canvas: ink. Accent: acid lime. HOLD/warn: hot amber. Surfaces: paper.
// Thick black borders + hard offset shadows, sharp corners, zero gradients.
const INK = '#0B0F0A'
const LIME = '#C6FF3A'
const AMBER = '#FF8A3D'
const PAPER = '#F5F3EA'

// Brutalist building blocks — shared so every element shares one language.
// Sharp corners (rounded-none) are part of the look, so they live on BORDER.
const BORDER = 'rounded-none border-[3px] border-black'
// On the ink canvas only light shadows read, so white/paper surfaces cast lime
// and the lime CTA casts amber (our two brights clashing on purpose).
const SHADOW_LIME = 'shadow-[6px_6px_0_0_#C6FF3A]'
const SHADOW_AMBER = 'shadow-[6px_6px_0_0_#FF8A3D]'
const SHADOW_BLACK = 'shadow-[6px_6px_0_0_#000]'
// Tactile press: slam the element onto its shadow.
const PRESS = 'transition-all active:translate-x-[6px] active:translate-y-[6px] active:shadow-none'
// Hover lift: pop up-left and grow the hard black shadow (for black-shadowed
// elements on the verdict card). Pairs with PRESS for a full press/lift feel.
const HOVER_LIFT = 'hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-[10px_10px_0_0_#000]'
// Underlined text buttons in the verdict's secondary action row.
const SECONDARY_BTN = 'flex items-center gap-1.5 underline decoration-2 underline-offset-4 transition hover:opacity-60'

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

type View = 'form' | 'thinking' | 'result'

export function PostOrNo() {
  const [text, setText] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [view, setView] = useState<View>('form')
  const [progress, setProgress] = useState(0)

  const signals = useMemo(() => analyze(text), [text])
  const canSubmit = text.trim().length > 0

  // Drive the fake "analysis" progress bar, then reveal the verdict.
  useEffect(() => {
    if (view !== 'thinking') return
    const tick = 50
    let elapsed = 0
    const id = setInterval(() => {
      elapsed += tick
      setProgress(Math.min(100, (elapsed / THINK_MS) * 100))
      if (elapsed >= THINK_MS) {
        clearInterval(id)
        setVerdict(decide(text))
        setView('result')
      }
    }, tick)
    return () => clearInterval(id)
  }, [view, text])

  const run = () => {
    if (!canSubmit) return
    setProgress(0)
    setVerdict(null)
    setView('thinking')
  }

  const editPost = () => {
    setVerdict(null)
    setView('form')
  }

  // Share the app itself (not the user's post) — native share sheet on mobile,
  // X intent fallback on desktop.
  const shareApp = async () => {
    const url = APP_URL
    const text = 'Stop overthinking your posts. Let the algorithm decide 👉'
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Post or No?', text, url })
      } catch {
        /* user dismissed the share sheet — do nothing */
      }
      return
    }
    window.open(
      `https://x.com/intent/post?text=${encodeURIComponent(`${text} ${url}`)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  const stageIndex = Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length))

  const isPost = verdict?.call === 'POST'

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1
          className="text-6xl font-black tracking-tighter uppercase sm:text-7xl"
          style={{ color: LIME, lineHeight: 0.9 }}
        >
          Post or No?
        </h1>
        <div className="mx-auto mt-4 h-2 w-44" style={{ backgroundColor: LIME }} />
        {view === 'form' && (
          <p className="mx-auto mt-5 max-w-md text-sm font-medium tracking-wide text-white/70 uppercase">
            Stop overthinking. Paste the post you&apos;re scared to publish and let the algorithm settle it.
          </p>
        )}
      </div>

      {/* Input */}
      {view === 'form' && (
        <div className="space-y-5">
          <div>
            <label
              htmlFor="post-text"
              className="mb-2 flex items-center gap-2 text-sm font-black tracking-wide uppercase"
            >
              <Quote className="h-4 w-4" style={{ color: LIME }} />
              The post you&apos;re afraid to publish
            </label>
            <textarea
              id="post-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              maxLength={MAX_CHARS}
              placeholder="Type the thing. The risky thing. The thing that's been in your drafts for three weeks…"
              className={`w-full resize-none px-4 py-3 font-medium text-black placeholder-black/40 outline-none ${BORDER} ${SHADOW_LIME} focus:shadow-[6px_6px_0_0_#FF8A3D]`}
              style={{ backgroundColor: PAPER }}
            />
            {/* Live signal readout — sharp brutalist tags */}
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold tracking-wide uppercase">
              <Tag warn={signals.chars > MAX_CHARS - 50}>
                {signals.chars} / {MAX_CHARS} chars
              </Tag>
              <Tag>{plural(signals.words, 'word')}</Tag>
              <Tag>{plural(signals.paragraphs, 'paragraph')}</Tag>
              {signals.questions > 0 && <Tag>{plural(signals.questions, 'question')}</Tag>}
              {signals.capsRatio > 0.3 && signals.chars > 8 && <Tag warn>shouting detected</Tag>}
            </div>
          </div>

          <button
            type="button"
            onClick={run}
            disabled={!canSubmit}
            className={`flex w-full items-center justify-center gap-2 px-6 py-4 text-xl font-black tracking-wide text-black uppercase ${BORDER} ${SHADOW_AMBER} ${PRESS} disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none`}
            style={{ backgroundColor: LIME }}
          >
            <Gauge className="h-6 w-6" />
            Should I post this?
          </button>
        </div>
      )}

      {/* Thinking / analysis theater */}
      {view === 'thinking' && (
        <div className={`p-6 sm:p-8 ${BORDER} ${SHADOW_LIME}`} style={{ backgroundColor: PAPER }}>
          <div className="mb-5 flex items-center gap-3 text-sm font-black tracking-wide text-black uppercase sm:text-lg">
            <RefreshCw className="h-5 w-5 shrink-0 animate-spin" />
            {STAGES[stageIndex]}
          </div>
          <div className={`h-6 w-full overflow-hidden ${BORDER}`} style={{ backgroundColor: INK }}>
            <div
              className="h-full transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%`, backgroundColor: LIME }}
            />
          </div>
          <div className="mt-3 flex justify-between font-mono text-xs font-bold tracking-wide text-black uppercase">
            <span>
              Stage {stageIndex + 1} / {STAGES.length}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>
      )}

      {/* Verdict */}
      {view === 'result' && verdict && (
        <div
          className={`p-7 text-center text-black ${BORDER} ${isPost ? SHADOW_AMBER : SHADOW_LIME}`}
          style={{ backgroundColor: isPost ? LIME : AMBER }}
        >
          <div className="mb-4 flex flex-col items-center gap-2">
            {isPost ? <Rocket className="h-9 w-9" /> : <Gauge className="h-9 w-9" />}
            <span className="text-4xl font-black tracking-tighter uppercase sm:text-6xl">{verdict.headline}</span>
          </div>

          <p className="mx-auto max-w-md font-bold">
            {verdict.line}{' '}
            <span className="whitespace-nowrap">
              Algorithm confidence: <span className="font-mono">{verdict.confidence}%</span>
            </span>
          </p>

          {/* Primary actions — get them to the post button before courage fades */}
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <PostButton href={intentUrl('x', text)} label="Post to X" bg="#000" fg={LIME} />
            <PostButton href={intentUrl('threads', text)} label="Post to Threads" bg={PAPER} fg="#000" />
          </div>

          {/* Secondary actions — tweak the post or share the app */}
          <div className="mt-5 flex justify-center gap-6 text-sm font-black tracking-wide uppercase">
            <button type="button" onClick={editPost} className={SECONDARY_BTN}>
              <Pencil className="h-4 w-4" />
              Edit post
            </button>
            <button type="button" onClick={shareApp} className={SECONDARY_BTN}>
              <Share2 className="h-4 w-4" />
              Share this
            </button>
          </div>

          <p className="mt-5 text-xs font-bold tracking-wide uppercase opacity-70">
            You can always delete it later. Worst case, it&apos;s a story.
          </p>
        </div>
      )}

      {/* Footer note — only once the "analysis" has begun, not on the landing page */}
      {view !== 'form' && (
        <p className="mt-10 text-center text-xs font-bold tracking-widest text-white/40 uppercase">
          This is for fun. The algorithm is a coin flip with a personality disorder, and it&apos;s rooting for you.{' '}
          <a
            href={SERVICES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-2 underline-offset-2 transition hover:opacity-70"
            style={{ color: LIME }}
          >
            I also build internal tools that aren&apos;t left to a coin flip.
          </a>
        </p>
      )}
    </div>
  )
}

// Sharp-cornered signal tag — lime outline on ink, amber when shouting.
function Tag({ children, warn }: { children: React.ReactNode; warn?: boolean }) {
  const color = warn ? AMBER : LIME
  return (
    <span className="rounded-none border-[2px] px-2 py-0.5" style={{ borderColor: color, color }}>
      {children}
    </span>
  )
}

// One of the two primary "post it" buttons on the verdict card. Same brutalist
// shell; only the link, label, and colors differ.
function PostButton({ href, label, bg, fg }: { href: string; label: string; bg: string; fg: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-2 px-6 py-3 text-base font-black tracking-wide uppercase ${BORDER} ${SHADOW_BLACK} ${PRESS} ${HOVER_LIFT}`}
      style={{ backgroundColor: bg, color: fg }}
    >
      <Send className="h-4 w-4" />
      {label}
    </a>
  )
}
