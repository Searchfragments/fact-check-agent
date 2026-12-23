# fact-check-agent

**Check any document, AI answer or claim against every AI and source, in one go.**

A starter you can clone and build on. Drop in a draft, a report, an AI answer or a reference list, and every checkable point comes back with a verdict and its sources:

| Verdict | Meaning |
|---|---|
| 🟢 **Found** | Supported, with sources |
| 🟠 **Leads** | Worth chasing |
| 🔴 **Contradicted** | Sources say otherwise |
| ⚪ **Not reachable** | The search reached nothing to continue from (not a claim that it does not exist) |

Powered by [Search Fragments](https://searchfragments.com). **Free. No API key. No sign-up.**

```
$ node check.mjs examples/sample.md

Found  Yuri Gagarin became the first human in space on 12 April 1961, aboard Vostok 1.
    April 12 in Space History - Cosmosphere - https://cosmo.org/april-12-in-space-history
Contradicted  The Great Wall of China is visible from the Moon with the naked eye.
    The Great Wall of China is visible from space: True or False? - https://the-epoch-institute.org/myths/the-great-wall-of-china-is-visible-from-space
Found  Apollo 11 landed on the Moon in July 1969, and Neil Armstrong was the first to step onto the surface.
    Apollo 11: From Kitty Hawk to the Moon in 66 Years | MiGFlug - https://migflug.com/afterburner/the-eagle-has-landed-66-years-from-kitty-hawk-to-the-moon
Found  Valentina Tereshkova was the first woman in space, flying in 1963.
    Who was the first woman in space? | Royal Museums Greenwich - https://www.rmg.co.uk/discover/explore/who-was-first-woman-space
Found  - Siddiqi, A. (2000). Challenge to Apollo: The Soviet Union and the Space Race, 1945-1974. NASA SP-2000-4408.
    Challenge to Apollo: The Soviet Union and the Space Race, 1945-1974 - Asif A. S… - https://books.google.com/books?id=5pQ9AQAAMAAJ
```

## Quick start (30 seconds)

```bash
git clone https://github.com/Searchfragments/fact-check-agent
cd fact-check-agent
node check.mjs examples/sample.md
```

Node 18+ and nothing to install.

```bash
node check.mjs report.txt                 # any plain-text file
cat draft.md | node check.mjs -           # from stdin
node check.mjs --text "Marie Curie won two Nobel Prizes."
node check.mjs report.txt --md report.md  # write a shareable Markdown report
node check.mjs report.txt --json          # structured output for your own pipeline
```

Use it in code:

```js
import { checkDocument } from './check.mjs'

const points = await checkDocument(aiAnswer)
const risky = points.filter((p) => p.label === 'Contradicted' || p.label === 'Not reachable')
```

## Python

```bash
pip install searchfragments
python python/check.py examples/sample.md
```

## Give your AI agent a fact-checker

**Vercel AI SDK** ([agent.mjs](agent.mjs)):

```bash
npm install ai @ai-sdk/openai @searchfragments/ai-sdk
OPENAI_API_KEY=... node agent.mjs "Was the Great Wall visible from the Moon?"
```

**LangChain / LangGraph** ([python/langchain_agent.py](python/langchain_agent.py)):

```bash
pip install "searchfragments[langchain]" langgraph langchain-openai
OPENAI_API_KEY=... python python/langchain_agent.py "Did Apollo 11 land in July 1969?"
```

CrewAI and the OpenAI Agents SDK are supported by the same Python package: see [searchfragments on PyPI](https://pypi.org/project/searchfragments/).

**Any MCP client** (Claude, Cursor, ChatGPT, Grok, VS Code): add a remote MCP server with this URL:

```
https://searchfragments.com/api/mcp
```

## What it can check

- **Whole documents**: essays, reports, notes, AI answers, articles (`scan_document`, 25 points per call; `check.mjs` pages through the rest for you)
- **Single claims and citations** (`verify_claim`)
- **Half-remembered things**: a book, film, paper or person you can only describe (`resolve_fragment`, with `gate_probe` as a few-second first look)

## Ideas to build on this

- A CI step that fact-checks your docs or blog posts before they publish
- A "check before you send" button for AI answers in your app
- A research assistant that cross-checks its own draft before showing it

## Links

- [searchfragments.com](https://searchfragments.com) · [Docs](https://searchfragments.com/docs) · [npm](https://www.npmjs.com/package/@searchfragments/ai-sdk) · [PyPI](https://pypi.org/project/searchfragments/)
- Questions: hello@searchfragments.com

MIT licensed.
