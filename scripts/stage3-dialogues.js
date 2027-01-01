/* Stage 3: Replace the 22 broken dialogues in docs/lessons.js with the exact
   approved turns from zico_agent_plan.md. dlg is not part of zXList or snd-*.js,
   so no audio keys change. */
'use strict';

const assert = require('assert');
const { loadLessons, saveLessons } = require('./audio-utils');

const REPLACEMENTS = [
  ['a1u4l5', 'We should meet after work.', 'I finish at five. What about you?'],
  ['a1u5l3', 'Welcome! What would you like to drink?', 'Yes, we do! Mint tea or black tea?'],
  ['a2u3l3', 'Oh, hello! Looking for a seat?', "No, it's free. Go right ahead."],
  ['a2u3l5', 'Hi, you look stressed. Is everything okay?', "Oh no, I'm sorry about that. We can move you to the next flight."],
  ['a2u5l2', 'How do you like that jacket?', 'Of course! The fitting room is the second door on the left.'],
  ['a2u5l4', 'Would you like to take this home today?', 'Yes, we do! It takes two days and costs fifty pounds.'],
  ['a2u6l3', 'You look pale. Are you feeling okay?', 'Let me check your temperature. Sit down and drink some water.'],
  ['a2u6l4', 'Take two tablets a day for five days.', 'No, take them after meals, not before.'],
  ['a2u7l1', 'Hey, do you have a minute?', 'Sure, what do you need?'],
  ['a2u7l4', "So we're meeting on Tuesday morning, right?", "Thursday works for me. I'll update the invite."],
  ['a2u8l1', 'Are you coming out tonight?', 'Me too. Mr Ali gives us something every day.'],
  ['a2u8l2', "So that's the rule on page ten. Clear?", "Of course. Let's look at the example together."],
  ['a2u8l5', 'That exam on Sunday looks tough.', "Yeah, I'd love to! I'm free after four."],
  ['a2u10l1', 'I love trying new dishes when I travel.', 'Yes, once! I tried koshari last year and loved it.'],
  ['a2u11l1', 'Any plans for the weekend?', "That's very kind! What time should I come?"],
  ['a2u11l4', 'Hello, clinic reception. How can I help you?', 'Of course. Morning or afternoon?'],
  ['a2u12l4', 'Hey, you look stuck. Everything alright?', "Sure, what's the problem? Let me try."],
  ['a2u4l3', 'The museum is on the other side of the city.', "It's about forty minutes by metro. It's longer in the morning."],
  ['a2u5l3', 'Hello! How can I help you?', 'No problem. Do you have the receipt?'],
  ['b1u1l3', "I've been working in Berlin for two years now.", 'A friend told me about a job, so I applied.'],
  ['b1u4l4', 'Studying the rules is the most important thing.', "Maybe. But without the rules, how do you know you're right?"],
  ['b2u3l2', "You're offering three hundred, but I can't go lower than three fifty.", 'Three twenty five, then. Done.']
];

const units = loadLessons();
const byId = new Map();
for (const u of units) {
  for (const l of (u.lessons || [])) byId.set(l.id, l);
}

for (const [id, z1, z2] of REPLACEMENTS) {
  const l = byId.get(id);
  assert(l, `Missing lesson ${id}`);
  assert(Array.isArray(l.dlg) && l.dlg.length === 3, `Unexpected dlg length for ${id}`);
  assert.strictEqual(l.dlg[0][0], 'z', `${id} dlg[0] speaker mismatch`);
  assert.strictEqual(l.dlg[1][0], 'u', `${id} dlg[1] speaker mismatch`);
  assert.strictEqual(l.dlg[1][1], '__', `${id} dlg[1] placeholder mismatch`);
  assert.strictEqual(l.dlg[2][0], 'z', `${id} dlg[2] speaker mismatch`);

  l.dlg = [['z', z1], ['u', '__'], ['z', z2]];
  console.log(`${id}: Z="${z1}" | U="${l.s}" | Z="${z2}"`);
}

saveLessons(units);
console.log(`\nSUCCESS: updated ${REPLACEMENTS.length} dialogues in docs/lessons.js`);
