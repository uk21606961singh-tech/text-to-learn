import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { Course, Module, Lesson } from '../models/index.js';
import { userId } from '../middlewares/auth.js';
import * as ai from '../services/ai.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const notFound = () => Object.assign(new Error('Not found'), { status: 404 });
const bad = (m) => Object.assign(new Error(m), { status: 400 });

router.get('/courses', wrap(async (req, res) => {
  res.json(await Course.find({ creator: userId(req) }).select('title description').sort('-createdAt'));
}));

router.post('/courses', wrap(async (req, res) => {
  const topic = String(req.body.topic || '').trim();
  if (topic.length < 3 || topic.length > 200) throw bad('Enter a topic of 3 to 200 characters');
  const outline = await ai.generateOutline(topic);
  const course = new Course({ title: outline.title, description: outline.description, tags: outline.tags, creator: userId(req) });
  for (const m of outline.modules) {
    const module = new Module({ title: m.title, course: course._id });
    const lessons = await Lesson.insertMany(m.lessons.map((title) => ({ title, module: module._id })));
    module.lessons = lessons.map((l) => l._id);
    await module.save();
    course.modules.push(module._id);
  }
  await course.save();
  res.status(201).json({ _id: course._id });
}));

async function findCourse(req) {
  if (!isValidObjectId(req.params.id)) throw notFound();
  const course = await Course.findOne({ _id: req.params.id, creator: userId(req) })
    .populate({ path: 'modules', populate: { path: 'lessons' } });
  if (!course) throw notFound();
  return course;
}

router.get('/courses/:id', wrap(async (req, res) => res.json(await findCourse(req))));

// Lessons are generated on first open, then served from the database.
router.post('/courses/:id/module/:m/lesson/:l', wrap(async (req, res) => {
  const course = await findCourse(req);
  const module = course.modules[req.params.m];
  const lesson = module?.lessons?.[req.params.l];
  if (!lesson) throw notFound();
  if (!lesson.isEnriched) {
    const d = await ai.generateLesson(course.title, module.title, lesson.title);
    lesson.set({ objectives: d.objectives, keyTopics: d.keyTopics, readings: d.readings, content: d.content,
      isEnriched: Boolean(process.env.GEMINI_API_KEY) });
    await lesson.save();
  }
  res.json(lesson);
}));

router.post('/hinglish', wrap(async (req, res) => {
  const text = String(req.body.text || '').slice(0, 8000);
  if (!text) throw bad('No text');
  res.json({ text: await ai.toHinglish(text) });
}));

router.get('/youtube', wrap(async (req, res) => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.json({ id: null });
  const q = new URLSearchParams({ key, q: String(req.query.q || ''), part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '1' });
  const data = await (await fetch(`https://www.googleapis.com/youtube/v3/search?${q}`)).json();
  res.json({ id: data.items?.[0]?.id.videoId || null });
}));

export default router;
