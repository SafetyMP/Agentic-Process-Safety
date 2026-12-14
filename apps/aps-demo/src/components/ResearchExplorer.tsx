import { useState } from 'react';
import { researchAreas } from '../domain/researchCatalogue.ts';

function CodeLinks({ paths, title }: {paths: string[]; title: string}) {
  return <div><strong>{title}</strong>
    {paths.map(path => {
      const folder = path.endsWith('/');
      const label = folder ? 'Governance package' : path.split('/').pop();
      const url = 'https://github.com/SafetyMP/Agentic-Process-Safety/' + (folder ? 'tree' : 'blob') + '/main/' + path;
      return <a key={path} href={url} target="_blank" rel="noopener noreferrer">{label}
        <span aria-hidden="true"> ↗</span><span className="sr-only"> (opens in a new tab)</span></a>;
    })}
  </div>;
}

function Investigation({ area }: {area: typeof researchAreas[number]}) {
  const [topicIndex, pick] = useState(0);
  const [index, inspect] = useState(0);
  const topic = area.topics[topicIndex];
  const examples = topic.examples();
  const [, outcome, detail] = examples[index];
  return <>
    <div className="aps-research-controls">
      <label>Investigation
        <select value={topicIndex} onChange={event => { pick(Number(event.target.value)); inspect(0); }}>
          {area.topics.map((t, i) => <option key={t.title} value={i}>{t.title}</option>)}
        </select>
      </label>
      <label>Inspect an example
        <select value={index} onChange={event => inspect(Number(event.target.value))}>
          {examples.map(([label], i) => <option key={i} value={i}>{label}</option>)}
        </select>
      </label>
    </div>
    <section className="aps-research-reading" aria-label="Example result" aria-live="polite" aria-atomic="true">
      <span>{topic.mode}</span>
      <strong>{outcome}</strong>
      <code>{detail}</code>
    </section>
    <p>{topic.description}</p>
    <p><strong>Verify locally · </strong>{topic.inspect}</p>
    {topic.modules && <p><strong>Governance modules · </strong><code>{topic.modules}</code></p>}
    <div className="aps-research-links">
      <CodeLinks paths={topic.files} title="Implementation"/>
      <CodeLinks paths={topic.tests} title="Checks"/>
    </div>
  </>;
}

export function ResearchExplorer() {
  const [area, setArea] = useState(researchAreas[0]);
  return <details className="aps-research">
    <summary>Explore APS beyond dispatch<span>Hazard review, gateway, trials, evidence and browser models</span></summary>
    <section aria-label="Research explorer">
      <p>Inspect a separate example without changing your order. Only TypeScript models run here. The page never starts a service or sends a request to a supplier.</p>
      <div className="aps-research-areas" role="group" aria-label="Research area">
        {researchAreas.map(a => <button type="button" key={a.name} aria-pressed={area === a} onClick={() => setArea(a)}>{a.name}</button>)}
      </div>
      <Investigation key={area.name} area={area}/>
    </section>
  </details>;
}
