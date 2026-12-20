export const TUTOR_MODES = {
  explain_simply: {
    id: 'explain_simply',
    label: 'Explain Simply',
    instruction:
      'Use plain, friendly language suitable for the learner level. Break ideas into short sentences, avoid unnecessary jargon, and define any technical term immediately.',
    followUps: (target) => [
      `Can you give a real-world example of ${target}?`,
      `Can you explain ${target} with an analogy?`,
      `Quiz me on ${target}`,
    ],
  },
  explain_detail: {
    id: 'explain_detail',
    label: 'Explain in Detail',
    instruction:
      'Provide a rigorous, structured explanation covering anatomy/mechanism, cause-and-effect, relationships to adjacent structures, and why it matters functionally. Label any point beyond the curated context as general educational elaboration.',
    followUps: (target) => [
      `Summarize the key facts about ${target}`,
      `What common misconception relates to ${target}?`,
      `Quiz me on ${target}`,
    ],
  },
  real_world_example: {
    id: 'real_world_example',
    label: 'Real-World Example',
    instruction:
      'Connect the concept to concrete, everyday, clinical, or engineering situations the learner can recognize. Clearly state how the real-world scenario maps back to the curated lesson facts.',
    followUps: (target) => [
      `Explain ${target} with a simple analogy`,
      `Explain ${target} in more detail`,
      `Quiz me on ${target}`,
    ],
  },
  analogy: {
    id: 'analogy',
    label: 'Explain with an Analogy',
    instruction:
      'Create one memorable, accurate analogy appropriate to the learner pathway. Explicitly point out both where the analogy fits and where it breaks down so no misconception is introduced.',
    followUps: (target) => [
      `Give a real-world example of ${target}`,
      `Give me a hint to remember ${target}`,
      `Quiz me on ${target}`,
    ],
  },
  quiz_me: {
    id: 'quiz_me',
    label: 'Quiz Me',
    instruction:
      'Ask ONE focused concept-checking question about the selected structure or lesson. Do NOT reveal the answer immediately — invite the learner to respond and offer a hint if they want one.',
    followUps: (target) => [
      `Give me a hint for that question`,
      `Explain ${target} simply`,
      `Summarize ${target}`,
    ],
  },
  hint: {
    id: 'hint',
    label: 'Give Me a Hint',
    instruction:
      'Provide a progressive nudge or clue pointing the learner toward the key relationship or answer WITHOUT giving the final answer outright. End with a short guiding prompt.',
    followUps: (target) => [
      `Quiz me on ${target} again`,
      `Explain ${target} simply`,
      `Explain ${target} in detail`,
    ],
  },
  summarize: {
    id: 'summarize',
    label: 'Summarize',
    instruction:
      'Return a crisp 3–5 bullet summary anchored strictly to the curated reference content, plus one quick revision tip highlighting what learners often confuse.',
    followUps: (target) => [
      `Quiz me on ${target}`,
      `Ask a follow-up question about ${target}`,
      `Explain ${target} with an analogy`,
    ],
  },
  follow_up: {
    id: 'follow_up',
    label: 'Ask a Follow-up Question',
    instruction:
      'Acknowledge the current topic briefly, then ask one thoughtful deeper follow-up question that helps the learner connect this structure or concept to the broader system (e.g., neighbouring structures, circulation, or cause-and-effect).',
    followUps: (target) => [
      `Give me a hint`,
      `Explain ${target} in detail`,
      `Summarize ${target}`,
    ],
  },
};

const MODE_ALIASES = {
  'explain simply': 'explain_simply',
  'explain it more simply': 'explain_simply',
  'explain in detail': 'explain_detail',
  'real-world example': 'real_world_example',
  'give a real-world example': 'real_world_example',
  'give me a real-world example': 'real_world_example',
  'explain with an analogy': 'analogy',
  analogy: 'analogy',
  'quiz me': 'quiz_me',
  'ask me a question': 'quiz_me',
  'give me a hint': 'hint',
  hint: 'hint',
  summarize: 'summarize',
  'ask a follow-up question': 'follow_up',
  'follow-up': 'follow_up',
};

export function resolveTutorMode(rawMode) {
  if (!rawMode || typeof rawMode !== 'string') return TUTOR_MODES.explain_simply;
  const key = rawMode.trim().toLowerCase();
  if (key in TUTOR_MODES) return TUTOR_MODES[key];
  if (key in MODE_ALIASES) return TUTOR_MODES[MODE_ALIASES[key]];
  return TUTOR_MODES.explain_simply;
}

export function validateTutorRequest(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const required = ['question', 'lesson', 'level', 'context'];
  for (const field of required) {
    if (typeof body[field] !== 'string' || !body[field].trim() || body[field].length > 2000) {
      return { ok: false, error: `Invalid or missing field: ${field}` };
    }
  }
  const optionalStrings = [
    'componentId',
    'componentName',
    'componentExplanation',
    'mode',
    'subject',
    'lessonId',
    'pathway',
  ];
  for (const field of optionalStrings) {
    if (body[field] !== undefined && (typeof body[field] !== 'string' || body[field].length > 2000)) {
      return { ok: false, error: `Invalid optional field: ${field}` };
    }
  }
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > 12) {
      return { ok: false, error: 'history must be an array of at most 12 messages.' };
    }
    for (const msg of body.history) {
      if (
        !msg ||
        (msg.role !== 'user' && msg.role !== 'model') ||
        typeof msg.text !== 'string' ||
        msg.text.length > 2000
      ) {
        return { ok: false, error: 'Each history item requires role (user|model) and text.' };
      }
    }
  }
  if (body.incorrectAnswers !== undefined) {
    if (!Array.isArray(body.incorrectAnswers) || body.incorrectAnswers.length > 10) {
      return { ok: false, error: 'incorrectAnswers must be an array of at most 10 items.' };
    }
    for (const item of body.incorrectAnswers) {
      if (typeof item !== 'string' || item.length > 300) {
        return { ok: false, error: 'Each incorrectAnswers entry must be a short string.' };
      }
    }
  }
  return { ok: true };
}

export function buildSystemPrompt({
  lesson,
  lessonId,
  subject,
  level,
  pathway,
  context,
  componentName,
  componentExplanation,
  incorrectAnswers,
  modeDef,
}) {
  const lines = [
    `You are LearnSphere AI, a safe, accurate, age-appropriate educational tutor.`,
    `Learner pathway: ${pathway || level}. Learning level: ${level}.`,
    subject ? `Subject: ${subject}.` : '',
    `Lesson: ${lesson}${lessonId ? ` (${lessonId})` : ''}.`,
    `Active teaching mode: ${modeDef.label}.`,
    `Mode instruction: ${modeDef.instruction}`,
  ];

  if (componentName) {
    lines.push(
      `Selected 3D component: ${componentName}. Focus your response specifically on ${componentName} — do NOT give a generic overview of the entire subject unless asked.`,
      `Curated component reference: ${componentExplanation || context}`,
    );
  } else {
    lines.push(`Curated lesson reference: ${context}`);
  }

  if (Array.isArray(incorrectAnswers) && incorrectAnswers.length > 0) {
    lines.push(
      `Recent learner quiz mistakes to address gently where relevant: ${incorrectAnswers.join(' | ')}.`,
      `Watch for related misconceptions and suggest one targeted revision tip when helpful.`,
    );
  }

  lines.push(
    `Grounding rules:`,
    `- Use the curated reference material above as your primary source.`,
    `- Do NOT invent anatomical facts or fabricate external citations.`,
    `- Clearly distinguish curated reference facts from any general AI-generated elaboration.`,
    `- If the available lesson context cannot answer a question reliably, say so clearly instead of guessing.`,
    `- Keep formatting clean and scannable with short paragraphs or bullets.`,
  );

  return lines.filter(Boolean).join('\n');
}

function buildDemoAnswer({ modeDef, target, refText, incorrectAnswers }) {
  const mistakeNote =
    Array.isArray(incorrectAnswers) && incorrectAnswers.length > 0
      ? `\n\nRevision note: You recently missed "${incorrectAnswers[0]}". Try revisiting that concept right after this.`
      : '';

  switch (modeDef.id) {
    case 'explain_simply':
      return `[Demo mode — no live AI configured]\nSimply put, ${target}:\n${refText}${mistakeNote}`;
    case 'explain_detail':
      return `[Demo mode — no live AI configured]\nDetailed reference for ${target}:\n${refText}\n\nNote: Live AI elaboration requires GEMINI_API_KEY and GEMINI_MODEL on the backend.${mistakeNote}`;
    case 'real_world_example':
      return `[Demo mode — no live AI configured]\nReal-world connection for ${target}: Consider how the function described in the reference works during everyday activity or exercise.\nReference: ${refText}${mistakeNote}`;
    case 'analogy':
      return `[Demo mode — no live AI configured]\nAnalogy prompt for ${target}: Think of it as a specialized part of a coordinated pump/system. (Configure Gemini for a tailored analogy with explicit limitations.)\nReference: ${refText}${mistakeNote}`;
    case 'quiz_me':
      return `[Demo mode — no live AI configured]\nQuick check on ${target}: Based on the reference below, what is its primary role in one sentence?\nHint: Focus on its function and neighbouring structures.${mistakeNote}`;
    case 'hint':
      return `[Demo mode — no live AI configured]\nHint for ${target}: Look closely at where it sits and which structures connect to it before deciding its role.${mistakeNote}`;
    case 'summarize':
      return `[Demo mode — no live AI configured]\nSummary of ${target}:\n• ${refText.split('. ').slice(0, 3).join('\n• ')}${mistakeNote}`;
    case 'follow_up':
      return `[Demo mode — no live AI configured]\nFollow-up question on ${target}: If ${target} stopped working properly, what would happen to the structures directly connected to it?${mistakeNote}`;
    default:
      return `[Demo mode — no live AI configured]\nReference for ${target}: ${refText}${mistakeNote}`;
  }
}

export async function tutor(payload, env = process.env, fetcher = fetch) {
  const {
    question = '',
    lesson = 'Lesson',
    lessonId,
    level = 'General learner',
    pathway,
    subject,
    context = '',
    componentId,
    componentName,
    componentExplanation,
    mode,
    history = [],
    incorrectAnswers = [],
  } = payload || {};

  const modeDef = resolveTutorMode(mode);
  const target = componentName || lesson;
  const refText = (componentExplanation || context || '').trim();
  const focusLabel = componentName ? `${componentName} (in ${lesson})` : lesson;
  const referenceBasis = componentName
    ? `Curated anatomy reference: ${componentName}`
    : `Curated lesson reference: ${lesson}`;

  const adaptiveMeta = {
    lessonId: lessonId || null,
    componentId: componentId || null,
    mode: modeDef.id,
    hintRequested: modeDef.id === 'hint',
    quizRequested: modeDef.id === 'quiz_me',
    hasIncorrectContext: Array.isArray(incorrectAnswers) && incorrectAnswers.length > 0,
    timestamp: new Date().toISOString(),
  };

  if (!env.GEMINI_API_KEY || !env.GEMINI_MODEL) {
    return {
      demo: true,
      mode: modeDef.id,
      modeLabel: modeDef.label,
      answer: buildDemoAnswer({ modeDef, target, refText, incorrectAnswers }),
      referenceBasis,
      suggestedFollowUps: modeDef.followUps(target),
      adaptiveMeta,
    };
  }

  const systemText = buildSystemPrompt({
    lesson,
    lessonId,
    subject,
    level,
    pathway,
    context,
    componentName,
    componentExplanation,
    incorrectAnswers,
    modeDef,
  });

  const contents = [
    ...history.slice(-10).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    { role: 'user', parts: [{ text: `[${focusLabel} · ${modeDef.label}] ${question}` }] },
  ];

  const timeoutMs = Number(env.GEMINI_TIMEOUT_MS) || 15000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let r;
  try {
    r = await fetcher(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
        }),
        signal: controller.signal,
      },
    );
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Provider timeout');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!r.ok) throw new Error('Provider error ' + r.status);
  const d = await r.json();
  const answer =
    d.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || 'No answer returned.';

  return {
    demo: false,
    mode: modeDef.id,
    modeLabel: modeDef.label,
    answer,
    referenceBasis,
    suggestedFollowUps: modeDef.followUps(target),
    adaptiveMeta,
  };
}
