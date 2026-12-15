# Post or No

A tiny, absurdly confident hype machine for the post you are scared to publish. Paste it in, watch a very serious algorithm pretend to analyse it for four seconds, and get told to ship it.

[Open Post or No](https://gruz0.github.io/post-or-no/) · [Connect with Alexander Kadyrov](https://www.linkedin.com/in/alexanderkadyrov/) · [View the source](https://github.com/gruz0/post-or-no)

![Post or No showing a paste box with a draft post and the "Should I post this?" button](public/og-image.png)

## Why it exists

Most posts that never get published were not too bad. They sat in the drafts folder because nobody pressed the button. Post or No is a joke with a point: the "analysis" is theatre, and the verdict is a push towards publishing.

## How it works

- You paste a post of up to 500 characters, so it still fits on Threads and does not get cut on X.
- A fake analysis runs for about four seconds, with a progress bar and a few made-up stages.
- The verdict is POST about 88% of the time and HOLD the rest, with an "algorithm confidence" that is picked at random. HOLD is never a no: it is a dramatic pause.
- The verdict line reacts to what you wrote (length, paragraphs, questions, exclamation marks), only to make it feel earned.
- "Post to X" and "Post to Threads" open the platform's own compose window with your text filled in. Nothing is posted for you.

It is a coin flip with a personality, not a referee. Do not use it to decide anything that matters.

## Data and privacy

Everything runs in the browser. There is no backend, no account and no database. The text you paste is never sent to a server, stored or logged, and it leaves the page only when you click "Post to X" or "Post to Threads".

The app uses cookie-free Umami analytics on its production host for page visits. Your text is not part of those events.

## Run locally

```bash
bun install
bun run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for project scripts, checks and deployment notes.

## About the author

I'm [Alexander Kadyrov](https://www.linkedin.com/in/alexanderkadyrov/), a software engineer based in Dubai. I build AI solutions and MVPs, and work with founders as a fractional CTO. Post or No is one of the small experiments I build for fun; I also build [internal tools](https://alexkadyrov.com/services/internal-tools) that are not left to a coin flip.

If you need something similar for your business, [book a call](https://cal.com/alexkadyrov/startups) or message me on LinkedIn.
