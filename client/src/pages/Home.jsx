import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api.js';

export default function Home() {
  const [topic, setTopic] = useState('');
  const [courses, setCourses] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { api('/courses').then(setCourses).catch((e) => setError(e.message)); }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try { navigate(`/courses/${(await api('/courses', { topic }))._id}`); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  return <>
    <h1>What do you want to learn?</h1>
    <form onSubmit={submit}>
      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Intro to React Hooks" aria-label="Topic" required minLength={3} maxLength={200} />
      <button disabled={busy}>{busy ? 'Generating…' : 'Generate course'}</button>
    </form>
    {error && <p className="error">{error}</p>}
    <h2>Your courses</h2>
    {!courses.length && <p>No courses yet. Enter a topic above.</p>}
    <ul>{courses.map((c) => <li key={c._id}><Link to={`/courses/${c._id}`}>{c.title}</Link></li>)}</ul>
  </>;
}
