import { describe, expect, it } from 'vitest'
import { analyze, decide, intentUrl } from './verdict'

function sequence(...values: number[]) {
  let index = 0
  return () => values[Math.min(index++, values.length - 1)]
}

describe('analyze', () => {
  it('returns zeroes for empty input', () => {
    expect(analyze('   ')).toEqual({
      chars: 0,
      words: 0,
      paragraphs: 0,
      questions: 0,
      exclamations: 0,
      capsRatio: 0,
    })
  })

  it('counts words, paragraphs, questions and exclamations', () => {
    const signals = analyze('Is this ready?\n\nShip it!  Now!')
    expect(signals.words).toBe(6)
    expect(signals.paragraphs).toBe(2)
    expect(signals.questions).toBe(1)
    expect(signals.exclamations).toBe(2)
  })

  it('counts a single line as one paragraph', () => {
    expect(analyze('One thought').paragraphs).toBe(1)
  })

  it('measures the share of capital letters', () => {
    expect(analyze('ABcd 123').capsRatio).toBe(0.5)
  })
})

describe('decide', () => {
  it('says POST with 84–99% confidence when the roll is under 88%', () => {
    const low = decide('hello', sequence(0, 0, 0, 0))
    expect(low.call).toBe('POST')
    expect(low.confidence).toBe(84)
    expect(low.headline).toBe('POST IT.')

    const high = decide('hello', sequence(0.879, 0.999, 0, 0))
    expect(high.call).toBe('POST')
    expect(high.confidence).toBe(99)
  })

  it('says HOLD with 51–62% confidence at the 88% boundary and above', () => {
    const verdict = decide('hello', sequence(0.88, 0, 0, 0))
    expect(verdict.call).toBe('HOLD')
    expect(verdict.confidence).toBe(51)
    expect(verdict.headline).toBe('HMM… ALMOST.')

    expect(decide('hello', sequence(0.99, 0.999, 0, 0)).confidence).toBe(62)
  })

  it('weaves the signals of the post into the verdict line', () => {
    const verdict = decide('Two words', sequence(0, 0, 0, 0))
    expect(verdict.line).toContain('9 characters')
  })

  it('posts about 88% of the time over a uniform sweep', () => {
    let posts = 0
    for (let i = 0; i < 1000; i += 1) {
      if (decide('hello', sequence(i / 1000, 0, 0, 0)).call === 'POST') posts += 1
    }
    expect(posts).toBe(880)
  })
})

describe('intentUrl', () => {
  it('encodes the trimmed post for X', () => {
    expect(intentUrl('x', '  Hello & goodbye?  ')).toBe('https://x.com/intent/post?text=Hello%20%26%20goodbye%3F')
  })

  it('encodes the trimmed post for Threads', () => {
    expect(intentUrl('threads', 'Hi there')).toBe('https://www.threads.net/intent/post?text=Hi%20there')
  })
})
