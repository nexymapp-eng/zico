# Sentence lessons (sample content)

Six draft lessons, three A1 and three A2, one target sentence each. They exist so the lesson
screens can be built and reviewed against real content before the full A1-B2 path is written.
They are **not** the 240-lesson path; that is a separate content task after teacher review.

## Files

- `a1.json` - A1-U01-L01 to L03: introductions, asking for water, asking where something is.
- `a2.json` - A2-U01-L01 to L03: asking to repeat, asking how long a trip takes, telling a plan.

Each file is `{ level, review_status, lessons: [...] }` and every file must pass `validateSet`
from `sentence-lessons.js` (see `test/sentence-lessons.test.js`).

## One lesson

| Field | What it holds |
|---|---|
| `id` | `A1-U01-L01`: level, unit, lesson |
| `target_sentence` | the one sentence the lesson teaches |
| `meaning_ar` | its meaning in Arabic |
| `context` | where a person would say it |
| `chunks[]` | `text`, `ar`, `role` - the sentence in meaning chunks, in order. Joined, they must rebuild `target_sentence` |
| `structure_note` | the pattern behind the sentence, in Arabic |
| `reference_audio` | `accent` (`en-US` or `en-GB`), `speed`, `file` (null until real audio exists) |
| `pronunciation_notes` | short guidance lines, never a score |
| `variation_slot` | the part of the sentence that step 8 swaps |
| `variations[]` | `text`, `ar` - they show the pattern; a variation is never the target again and is never a new memorisation target |
| `practice_dialogue.situation_ar` | the situation for step 9 |
| `recall_test` | the Arabic prompt for step 10; it must not contain the sentence or a chunk of it |
| `progress` | the six dimensions: listening, meaning, imitation, production, transfer, retention |

## Review status

`draft: needs teacher review` until the owner or a teacher reads the Arabic. The English is
deliberately plain A1/A2: no contractions that hide the pattern, no idiom.

## Adding a level

Copy the shape, keep ids in `A2-U01-L01` form, and run the test. Duplicate ids or duplicate
target sentences inside one file are rejected.
