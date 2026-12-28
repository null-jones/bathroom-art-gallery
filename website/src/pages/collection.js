import React, {useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {categoryLabel, displayArtist, displayTitle, journalOrder, useCollection} from '@site/src/lib/collection';

function Entry({work, number, categories}) {
  const image = useBaseUrl(work.image ? `/img/collection/${work.image}` : '/');
  const target = `/collection/${work.slug}`;
  const title = displayTitle(work);
  const caption = [displayArtist(work), work.image_note].filter(Boolean).join(' · ');
  return (
    <article className="jw-entry">
      {work.image && (
        <figure>
          <Link className="jw-plate" to={target}>
            <img src={image} alt={work.image_alt || title} loading="lazy" />
          </Link>
          <figcaption>
            <i>{title}</i>{caption && `　/　${caption}`}
          </figcaption>
        </figure>
      )}
      <div>
        <span className="jw-kicker jw-ticket">
          {String(number).padStart(2, '0')}　/　{categoryLabel(categories, work.category)}
          {work.status === 'draft' && ' · In cataloguing'}
        </span>
        <h2>{title}</h2>
        <p>{work.label || [work.series, work.medium].filter(Boolean).join(' · ')}</p>
        <Link className="jw-pill" to={target} aria-label={`View ${title}`}>
          {work.image ? 'View work' : 'View record'} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

export default function Collection() {
  const {objects, categories, site} = useCollection();
  const [selected, setSelected] = useState('all');
  const works = journalOrder(objects, site.featured);
  const filters = categories.filter((c) => works.some((o) => o.category === c.key));
  const shown = works.filter((o) => selected === 'all' || o.category === selected);
  return (
    <Layout title="Collection" description="Every work in the Jones & Wilson Collection.">
      <main className="jw-wide jw-journal">
        <div className="jw-strip">
          <h1>The collection</h1>
          <div className="jw-chips" role="group" aria-label="Filter by category">
            {[{key: 'all', label: 'All works'}, ...filters].map((c) => (
              <button
                key={c.key}
                className="jw-chip"
                aria-pressed={selected === c.key}
                onClick={() => setSelected(c.key)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          {selected === 'numismatics' && <p><Link to="/coins">Browse the coins in case order →</Link></p>}
          {shown.length === 0 && <p>No works in this category yet.</p>}
          {shown.map((work) => (
            <Entry key={work.slug} work={work} number={works.indexOf(work) + 1} categories={categories} />
          ))}
        </div>
      </main>
    </Layout>
  );
}
