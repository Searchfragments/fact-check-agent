#!/usr/bin/env node
// fact-check-agent: check a document, an AI answer or a claim against every AI and source.
// Zero dependencies. Node 18+. Free, no API key.
//
//   node check.mjs examples/sample.md          check a file (txt, md, any plain text)
//   cat draft.txt | node check.mjs -           check stdin
//   node check.mjs --text "Marie Curie won two Nobel Prizes."
//   node check.mjs report.md --json            raw JSON
//   node check.mjs report.md --md out.md       write a shareable Markdown report

import { readFileSync, writeFileSync } from 'node:fs'

const ENDPOINT = process.env.SEARCH_FRAGMENTS_URL || 'https://searchfragments.com/api/mcp'
const PAGE = 25 // scan_document checks at most 25 points per call

// Every verdict maps to one of four plain labels.
const LABEL = {
  supported: 'Found', ORIGIN_OF_TRUTH: 'Found', REGISTRY_RECORD: 'Found',
  partially_supported: 'Leads', PARTIAL_ORIGIN: 'Leads', // insufficient_evidence: not enough to settle it, so leads
  unsupported: 'Contradicted',
  insufficient_evidence: 'Leads', NOT_REACHABLE: 'Not reachable',
}
const COLOR = { Found: 32, Leads: 33, Contradicted: 31, 'Not reachable': 90 }
const tty = process.stdout.isTTY
const paint = (label) => (tty ? `\x1b[${COLOR[label] ?? 0}m${label}\x1b[0m` : label)

const clip = (t, n = 80) => (t && t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t || '')

async function call(name, args) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'user-agent': 'fact-check-agent/0.1 (+https://github.com/Searchfragments/fact-check-agent)',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  const text = await res.text()
  let msg
  try { msg = JSON.parse(text) } catch { const m = text.match(/data: (\{.*\})/); msg = m && JSON.parse(m[1]) }
  if (!msg) throw new Error(`Search Fragments: unexpected response (HTTP ${res.status})`)
  if (msg.error) throw new Error(`Search Fragments: ${msg.error.message}`)
  const out = msg.result?.content?.[0]?.text ?? ''
  try { return JSON.parse(out) } catch { throw new Error(out || 'Search Fragments: empty result') }
}

// Check a whole document, page by page, until every extracted point has a verdict.
export async function checkDocument(document) {
  const all = []
  for (let offset = 0; ; offset += PAGE) {
    const r = await call('scan_document', { document, offset })
    all.push(...(r.elements ?? []))
    const extracted = r.counts?.extracted ?? 0
    if (offset + PAGE >= extracted || !(r.elements ?? []).length) break
  }
  return all.map((e) => ({
    text: e.text,
    kind: e.kind,
    label: e.status === 'checked' ? (LABEL[e.verdict] ?? 'Not reachable') : 'Not checked',
    verdict: e.verdict,
    note: e.stated_limits || e.message || '',
    sources: (e.evidence ?? []).filter((s) => s.url).slice(0, 3).map((s) => ({ title: clip(s.title), url: s.url, quote: s.quote })),
  }))
}

function toMarkdown(points) {
  const n = (l) => points.filter((p) => p.label === l).length
  const lines = [
    '# Fact-check report',
    '',
    `Found ${n('Found')} · Leads ${n('Leads')} · Contradicted ${n('Contradicted')} · Not reachable ${n('Not reachable')}`,
    '',
  ]
  for (const p of points) {
    lines.push(`- **${p.label}**: ${p.text}`)
    for (const s of p.sources) lines.push(`  - [${s.title || s.url}](${s.url})`)
  }
  lines.push('', 'Checked with [Search Fragments](https://searchfragments.com). Not reachable means the search reached nothing to continue from, not that the thing does not exist.')
  return lines.join('\n')
}

async function main() {
  const argv = process.argv.slice(2)
  const flag = (f) => argv.includes(f)
  const opt = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined }
  let doc = opt('--text')
  const file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--md' && argv[i - 1] !== '--text')
  if (!doc && file === '-') doc = readFileSync(0, 'utf8')
  else if (!doc && file) doc = readFileSync(file, 'utf8')
  if (!doc) {
    console.error('Usage: node check.mjs <file | -> [--json] [--md report.md]   or   node check.mjs --text "a claim"')
    process.exit(1)
  }
  console.error('Checking against every AI and source (each point takes a few seconds)...')
  const points = await checkDocument(doc)
  if (flag('--json')) return console.log(JSON.stringify(points, null, 2))
  for (const p of points) {
    console.log(`\n${paint(p.label)}  ${p.text}`)
    for (const s of p.sources) console.log(`    ${s.title ? s.title + ' - ' : ''}${s.url}`)
  }
  const md = opt('--md')
  if (md) { writeFileSync(md, toMarkdown(points)); console.error(`\nReport written to ${md}`) }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1) })
