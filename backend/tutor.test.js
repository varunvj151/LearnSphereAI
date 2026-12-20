import test from 'node:test';
import assert from 'node:assert';
import {
  TUTOR_MODES,
  buildSystemPrompt,
  resolveTutorMode,
  tutor,
  validateTutorRequest,
} from './tutor.js';
import { createRateLimiter } from './server.js';

test('all 8 teaching modes exist and have distinct system instructions', () => {
  const modeIds = Object.keys(TUTOR_MODES);
  assert.equal(modeIds.length, 8);
  const instructions = new Set(modeIds.map((id) => TUTOR_MODES[id].instruction));
  assert.equal(instructions.size, 8);
});

test('all 8 modes work in demo mode with distinct outputs', async () => {
  const answers = new Set();
  for (const mode of Object.keys(TUTOR_MODES)) {
    const res = await tutor(
      {
        question: `Help with Left Ventricle`,
        lesson: 'Human Heart Anatomy',
        lessonId: 'human-heart',
        level: 'College students',
        context: 'Left ventricle pumps oxygen-rich blood to the aorta.',
        componentId: 'left-ventricle',
        componentName: 'Left Ventricle',
        componentExplanation: 'Thick muscular chamber pumping oxygen-rich blood.',
        mode,
      },
      {},
    );
    assert.equal(res.demo, true);
    assert.equal(res.mode, mode);
    assert.equal(res.adaptiveMeta.componentId, 'left-ventricle');
    assert.ok(Array.isArray(res.suggestedFollowUps) && res.suggestedFollowUps.length > 0);
    answers.add(res.answer);
  }
  assert.equal(answers.size, 8);
});

test('resolveTutorMode maps friendly labels and falls back cleanly', () => {
  assert.equal(resolveTutorMode('Quiz Me').id, 'quiz_me');
  assert.equal(resolveTutorMode('Explain with an Analogy').id, 'analogy');
  assert.equal(resolveTutorMode('unknown-mode').id, 'explain_simply');
});

test('component-specific context and incorrect answers enter system prompt', () => {
  const prompt = buildSystemPrompt({
    lesson: 'Human Heart Anatomy',
    lessonId: 'human-heart',
    subject: 'Anatomy',
    level: 'College students',
    pathway: 'College',
    context: 'Heart overview',
    componentName: 'Left Ventricle',
    componentExplanation: 'Thick wall powers systemic circulation.',
    incorrectAnswers: ['Which valve separates the left atrium and left ventricle?'],
    modeDef: TUTOR_MODES.explain_detail,
  });
  assert.match(prompt, /Left Ventricle/);
  assert.match(prompt, /do NOT give a generic overview/i);
  assert.match(prompt, /mitral|left atrium/i);
  assert.match(prompt, /Do NOT invent anatomical facts/i);
});

test('follow-up conversation history is forwarded to Gemini contents', async () => {
  let capturedBody = null;
  const fakeFetch = async (_url, opts) => {
    capturedBody = JSON.parse(opts.body);
    return {
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Because it pumps to the whole body.' }] } }],
      }),
    };
  };

  const res = await tutor(
    {
      question: 'Why is its wall so thick?',
      lesson: 'Human Heart Anatomy',
      level: 'College students',
      context: 'Heart lesson',
      componentName: 'Left Ventricle',
      mode: 'explain_detail',
      history: [
        { role: 'user', text: 'What is the left ventricle?' },
        { role: 'model', text: 'It is the lower-left pumping chamber.' },
      ],
    },
    { GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'test-model' },
    fakeFetch,
  );

  assert.equal(res.demo, false);
  assert.equal(res.answer, 'Because it pumps to the whole body.');
  assert.equal(capturedBody.contents.length, 3);
  assert.equal(capturedBody.contents[0].role, 'user');
  assert.equal(capturedBody.contents[1].role, 'model');
  assert.match(capturedBody.contents[2].parts[0].text, /Left Ventricle/);
});

test('validateTutorRequest rejects missing fields and malformed history', () => {
  assert.equal(validateTutorRequest(null).ok, false);
  assert.equal(validateTutorRequest({ question: 'hi' }).ok, false);
  assert.equal(
    validateTutorRequest({
      question: 'hi',
      lesson: 'Heart',
      level: 'College',
      context: 'ctx',
      history: [{ role: 'admin', text: 'nope' }],
    }).ok,
    false,
  );
  assert.equal(
    validateTutorRequest({
      question: 'Why thick?',
      lesson: 'Human Heart Anatomy',
      level: 'College students',
      context: 'ctx',
      history: [{ role: 'user', text: 'Hello' }],
      incorrectAnswers: ['Missed valve question'],
    }).ok,
    true,
  );
});

test('provider errors are raised', async () => {
  await assert.rejects(
    tutor(
      { question: 'q', lesson: 'l', level: 'lv', context: 'c' },
      { GEMINI_API_KEY: 'k', GEMINI_MODEL: 'm' },
      async () => ({ ok: false, status: 500 }),
    ),
  );
});

test('rate limiter allows requests up to limit and returns 429 afterwards', () => {
  const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60_000 });
  const req = { ip: '127.0.0.1' };
  let nextCount = 0;
  let statusCode = null;
  const res = {
    setHeader() {},
    status(code) {
      statusCode = code;
      return { json() {} };
    },
  };
  const next = () => {
    nextCount += 1;
  };
  limiter(req, res, next);
  limiter(req, res, next);
  limiter(req, res, next);
  assert.equal(nextCount, 2);
  assert.equal(statusCode, 429);
});
