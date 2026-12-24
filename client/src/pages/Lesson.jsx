import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LessonRenderer from '../components/LessonRenderer.jsx';
import { api } from '../utils/api.js';

const search = (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

export default function Lesson() {
  const { courseId, m, l } = useParams();
  const [lesson, setLesson] = useState(null);
  const [hinglish, setHinglish] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    setLesson(null); setHinglish(''); setError('');
    api(`/courses/${courseId}/module/${m}/lesson/${l}`, {}).then(setLesson).catch((e) => setError(e.message));
    return () => speechSynthesis.cancel();
  }, [courseId, m, l]);

  async function explain() {
    setError('');
    try {
      const text = lesson.content.filter((b) => b.type === 'paragraph').map((b) => b.text).join('\n');
      setHinglish((await api('/hinglish', { text })).text);
    } catch (e) { setError(e.message); }
  }
  const speak = () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(hinglish);
    u.lang = 'hi-IN';
    speechSynthesis.speak(u);
  };

  if (!lesson) return error ? <p className="error">{error}</p> : <p>Preparing your lesson…</p>;
  return <article>
    <Link className="noprint" to={`/courses/${courseId}`}>Back to syllabus</Link>
    <h1>{lesson.title}</h1>
    <div className="noprint">
      <button onClick={() => window.print()}>Download PDF</button>
      <button onClick={explain}>Explain in Hinglish</button>
    </div>
    {error && <p className="error">{error}</p>}
    {hinglish && <aside><p>{hinglish}</p><button className="noprint" onClick={speak}>Listen</button></aside>}
    <h3>Objectives</h3><ul>{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
    <h3>Key topics</h3><p>{lesson.keyTopics.join(', ')}</p>
    <LessonRenderer key={lesson._id} content={lesson.content} />
    <h3>Further reading</h3>
    <ul>{lesson.readings.map((r) => <li key={r.title}><a href={search(r.query || r.title)} target="_blank" rel="noreferrer">{r.title}</a></li>)}</ul>
  </article>;
}
