// An AI agent that fact-checks before it answers, using the Vercel AI SDK.
//
//   npm install ai @ai-sdk/openai @searchfragments/ai-sdk
//   OPENAI_API_KEY=... node agent.mjs "Was the Great Wall of China visible from the Moon?"
//
// Swap the model for any AI SDK provider (Anthropic, Google, xAI, ...).
// Search Fragments itself needs no API key.

import { generateText, stepCountIs } from 'ai'
import { openai } from '@ai-sdk/openai'
import { searchFragmentsTools, SEARCH_FRAGMENTS_SYSTEM_PROMPT } from '@searchfragments/ai-sdk'

const question = process.argv.slice(2).join(' ') || 'Check this: Marie Curie won two Nobel Prizes, in physics and chemistry.'

const { text } = await generateText({
  model: openai('gpt-5.4'),
  system: SEARCH_FRAGMENTS_SYSTEM_PROMPT,
  prompt: question,
  tools: searchFragmentsTools(),
  stopWhen: stepCountIs(4),
})

console.log(text)
