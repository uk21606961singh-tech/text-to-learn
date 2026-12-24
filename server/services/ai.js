const fail = (message, status = 502) => Object.assign(new Error(message), { status });

async function gemini(prompt, json = true) {
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      ...(json && { generationConfig: { responseMimeType: 'application/json' } })
    }),
    signal: AbortSignal.timeout(90000)
  });
  if (!res.ok) { console.error(await res.text()); throw fail('AI service failed', 502); }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
  if (!text) throw fail('Empty AI response');
  return json ? JSON.parse(text) : text;
}

export async function generateOutline(topic) {
  if (!process.env.GEMINI_API_KEY) return templateOutline(topic);
  const data = await gemini(`Create a course on the topic given between <topic> tags, from basic to advanced.
<topic>${topic}</topic>
Return JSON: {"title":"","description":"","tags":[""],"modules":[{"title":"","lessons":["lesson title"]}]}
Use 3-6 modules with 3-5 lessons each.`);
  if (!data.title || !data.modules?.length || data.modules.some((m) => !m.lessons?.length)) throw fail('Invalid course format, try again');
  return data;
}

export async function generateLesson(course, module, lesson) {
  if (!process.env.GEMINI_API_KEY) return templateLesson(lesson);
  const data = await gemini(`Write a lesson. Course: ${course}. Module: ${module}. Lesson: ${lesson}.
Return JSON: {"objectives":[""],"keyTopics":[""],"readings":[{"title":"","query":"web search words"}],
"content":[{"type":"heading","text":""},{"type":"paragraph","text":""},{"type":"code","language":"","text":""},
{"type":"video","query":""},{"type":"mcq","question":"","options":["","","",""],"answer":0,"explanation":""}]}
Include code only if relevant, one video block, and 4-5 mcq blocks at the end. "answer" is a zero-based index.`);
  if (!data.content?.length) throw fail('Invalid lesson format, try again');
  return data;
}

export async function toHinglish(text) {
  if (!process.env.GEMINI_API_KEY) throw fail('Add GEMINI_API_KEY to enable Hinglish', 400);
  return gemini(`Explain this to a student in simple Hinglish (Roman script), plain text only:\n${text}`, false);
}

// Offline fallback so the app can be tried without an API key.
const templateOutline = (t) => ({
  title: `Introduction to ${t}`,
  description: `A starter path for ${t} (template mode).`,
  tags: [t],
  modules: ['Foundations', 'Core concepts', 'Practice'].map((m) => ({
    title: m,
    lessons: ['Overview', 'Key ideas', 'Examples'].map((l) => `${m}: ${l} of ${t}`)
  }))
});
const templateLesson = (l) => ({
  objectives: [`Describe ${l}`], keyTopics: [l], readings: [{ title: l, query: l }],
  content: [
    { type: 'heading', text: l },
    { type: 'paragraph', text: 'This is template content. Add a Gemini API key for a full lesson.' },
    { type: 'video', query: l }
  ]
});
