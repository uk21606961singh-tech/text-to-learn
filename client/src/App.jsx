import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import Home from './pages/Home.jsx';
import Course from './pages/Course.jsx';
import Lesson from './pages/Lesson.jsx';
import { authOn, setTokenGetter } from './utils/api.js';

function Pages() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/courses/:courseId" element={<Course />} />
    <Route path="/courses/:courseId/module/:m/lesson/:l" element={<Lesson />} />
    <Route path="*" element={<p>Page not found.</p>} />
  </Routes>;
}

function AuthGate() {
  const { isLoading, isAuthenticated, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (isAuthenticated) { setTokenGetter(getAccessTokenSilently); setReady(true); }
  }, [isAuthenticated, getAccessTokenSilently]);
  if (isLoading) return <p>Loading…</p>;
  if (!isAuthenticated) return <button onClick={() => loginWithRedirect()}>Log in to continue</button>;
  return ready && <>
    <button className="plain" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>Log out</button>
    <Pages />
  </>;
}

export default function App() {
  return <div className="shell">
    <nav><Link to="/">Text-to-Learn</Link></nav>
    <main>{authOn ? <AuthGate /> : <Pages />}</main>
  </div>;
}
