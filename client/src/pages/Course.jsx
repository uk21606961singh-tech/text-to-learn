import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../utils/api.js';

export default function Course() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/courses/${courseId}`).then(setCourse).catch((e) => setError(e.message)); }, [courseId]);
  if (error) return <p className="error">{error}</p>;
  if (!course) return <p>Loading course…</p>;
  return <>
    <h1>{course.title}</h1>
    <p>{course.description}</p>
    {course.modules.map((m, i) => <section key={m._id}>
      <h2>Module {i + 1}: {m.title}</h2>
      <ol>{m.lessons.map((l, j) => <li key={l._id}><Link to={`module/${i}/lesson/${j}`}>{l.title}</Link></li>)}</ol>
    </section>)}
  </>;
}
