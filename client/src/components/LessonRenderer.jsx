import { useEffect, useState } from 'react';
import { api } from '../utils/api.js';

function Video({ query }) {
  const [id, setId] = useState(null);
  useEffect(() => { api(`/youtube?q=${encodeURIComponent(query)}`).then((d) => setId(d.id)).catch(() => {}); }, [query]);
  return id
    ? <iframe className="noprint" src={`https://www.youtube.com/embed/${id}`} title={query} allowFullScreen />
    : <p><a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer">Watch videos on {query}</a></p>;
}

function Mcq({ question, options = [], answer, explanation }) {
  const [picked, setPicked] = useState(null);
  return <fieldset>
    <legend>{question}</legend>
    {options.map((o, i) => <button key={i} onClick={() => setPicked(i)}
      className={picked === null ? 'plain' : i === answer ? 'right' : i === picked ? 'wrong' : 'plain'}>{o}</button>)}
    {picked !== null && <p>{picked === answer ? 'Correct. ' : 'Not quite. '}{explanation}</p>}
  </fieldset>;
}

const blocks = {
  heading: (b) => <h2>{b.text}</h2>,
  paragraph: (b) => <p>{b.text}</p>,
  code: (b) => <pre><code>{b.text}</code></pre>,
  video: (b) => <Video query={b.query} />,
  mcq: (b) => <Mcq {...b} />
};

export default function LessonRenderer({ content }) {
  return content.map((b, i) => <div key={i}>{blocks[b.type]?.(b)}</div>);
}
