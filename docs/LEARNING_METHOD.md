# Zico learning method (v1 reference)

Source: Osama's Arabic document "ZICO: learning methods and lesson path design" (Dec 5 2026). This file is an English working summary for developers. The Arabic original is the authority. Content counts below are a plan, not written lessons.

## Core idea
One lesson teaches ONE target sentence in depth. The user understands it, says it, and can produce it from memory in a new situation.

## Principles
- The full sentence is the unit, not the single word.
- Exactly one new target sentence per lesson. Examples and variations show the pattern but are never new memorisation targets in that lesson.
- Meaning and context come before imitating sound.
- Break the sentence into natural chunks, then rebuild it step by step.
- Speaking is a high priority. Listening, reading and writing stay as supporting skills.
- Repeating is not enough: the user must produce the sentence from memory and use it in a different context.
- Measure clarity and communication, not a perfect accent.
- Sentences that did not stick come back through spaced review.

## Path
4 levels (A1, A2, B1, B2) x 12 units x 5 lessons = 60 lessons per level, 240 planned lessons. Not yet written or reviewed.

Topics per level are in section 4 of the Arabic document.

## Lesson template (10 steps, order stays fixed)
1. Listen and understand (first without text, then with text and translation)
2. Break into chunks, explain each chunk's job
3. Explain structure (the rule behind the sentence, why this wording here)
4. Listen to each chunk alone, then inside the full sentence (replay, slower speed)
5. Echo practice: hear a chunk, pause, repeat; grow chunk by chunk
6. Shadowing: speak together with, or slightly behind, the audio
7. Record yourself and compare with the reference (no fake accuracy score)
8. Pattern variations: swap one slot, same structure (not new targets)
9. Use the sentence in a short dialogue with Gemini
10. Recall test: a situation is shown without the sentence, the user builds it

After every 5 lessons: a short multi-turn spoken conversation. Gemini reacts to the user's answers, no fixed script.

## Accent
User picks American or British reference audio and can change it later. Do not mix both inside one practice session.

## Gemini role in v1
- Teacher in the lesson: explains meaning, context, structure, chunks, answers questions.
- Conversation partner: plays roles (coworker, clerk, teacher, friend), builds on what the user said.
- Balanced correction: fix errors that hurt meaning during the chat, collect minor notes for an end summary (repeated mistakes, better phrasing, sentences to review).
- Pronunciation feedback is guidance only (unclear word, stress, rhythm, try again).
- Never show a number like "your accent is 85% American". No dedicated paid scoring in v1 (Speechace, Azure AI Speech are deferred until the app proves demand).

## Mastery (tracked per sentence, not one score)
listening recognition, meaning/context, sound imitation, independent production, transfer to a new context, retention after days.
Mastery means: understands it, can say it and use it clearly. Do not block progress for a small pronunciation slip; schedule extra review instead.

## Spaced review
Starting schedule (tunable): next day, a few days later, one week, several weeks. Adjust from real performance.
- Understood but cannot say it: redo listening, chunks, shadowing.
- Can repeat but not produce: hide text, ask from a situation.
- Can produce but not use in dialogue: new situation that needs it.
- Forgot after days: back to the review list, not necessarily the whole lesson.

## Cost control (v1)
- No always-on Gemini Live during lessons; use it for conversation and free practice where it adds value.
- Prefer fixed pre-recorded reference audio for sentences and chunks.
- Replay, record, self-compare are core features and need no paid analysis.
- Daily or weekly caps on voice chat, and monitor session cost.

## Lesson record (minimum fields)
```json
{
  "id": "A1-U01-L01",
  "level": "A1", "unit": 1, "lesson": 1,
  "target_sentence": "I was wondering if you could help me.",
  "meaning_ar": "كنت أتساءل إن كان بإمكانك مساعدتي.",
  "context": {"situation": "polite request for help", "register": "polite, indirect"},
  "chunks": [
    {"text": "I was wondering", "ar": "كنت أتساءل", "role": "polite lead-in"},
    {"text": "if you could", "ar": "إن كان بإمكانك", "role": "indirect request"},
    {"text": "help me", "ar": "مساعدتي", "role": "the actual request"}
  ],
  "structure_note": "I was wondering if you could + verb phrase",
  "reference_audio": {"accent": "en-US", "speed": "normal", "file": null},
  "pronunciation_notes": "Main stress on 'wondering'; stress 'help'. Do not present reductions as mandatory.",
  "variation_slot": ["help me with this report", "explain this", "give me a minute"],
  "practice_dialogue": "short situation that needs the target sentence",
  "recall_test": "prompt that elicits the sentence without showing it",
  "progress": {"listening": null, "meaning": null, "imitation": null, "production": null, "transfer": null, "retention": null, "next_review": null}
}
```
This is the worked example from the document. Note: this lesson's three variations are not separate lessons.

## Content quality rules
- Natural, common sentences with clear communicative value, not artificial grammar examples.
- Length and difficulty fit the level; state formality where needed.
- No repeated sentence across units unless it is a declared review or a justified new use.
- Alternative examples tied to the target pattern, short list.
- Consistent, clear reference audio, human-reviewed before release.
- A language teacher reviews a sample before scaling content to all levels.

## What Zico must not become
A single-word flashcard app; a multiple-choice quiz that replaces speaking; a repeat-after-me player with no understanding; a chatbot reading canned scripts; a tool that claims precise accent measurement; a path that blocks users over a small pronunciation error.

## Gap vs current app (as of main, Dec 5 2026)
Current lessons are word-based (UNITS with word lists, 3 lessons per unit, 9 question types: see, pic, listen, match, spell, a2e, gap, order, speak). Browser TTS is used for audio (`speechSynthesis`). There is no sentence-lesson model, chunking, echo/shadowing, recording, spaced review, or Gemini teacher. See the roadmap issues for the build order.
