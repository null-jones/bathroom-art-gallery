// One collection record: /collection/<slug>. Created by plugins/collection.js.

import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Viewer from './Viewer';
import ArtworkCard from '@site/src/components/ArtworkCard';
import {
  artistLine,
  categoryLabel,
  displayArtist,
  displayTitle,
  fmtDimensions,
  journalOrder,
  paragraphs,
  useCollection,
  WALL_LABEL,
} from '@site/src/lib/collection';

function Detail({term, children}) {
  if (children == null || children === '') return null;
  return (
    <>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </>
  );
}

function AudioGuide({object}) {
  const src = useBaseUrl(object.audio?.file ? `/audio/${object.audio.file}` : '/');
  if (!object.audio?.file) return null;
  return (
    <div className="jw-audio">
      <p className="jw-audio__stop">Audio guide{object.audio.stop ? ` · Stop ${object.audio.stop}` : ''}</p>
      <p className="jw-audio__title">
        {displayTitle(object)}
        {object.audio.narrator ? `, introduced by ${object.audio.narrator}` : ''}
      </p>
      <audio controls preload="none" src={src}>
        Your browser cannot play this audio.
      </audio>
    </div>
  );
}

export default function ObjectPage({object}) {
  const {objects, categories, site} = useCollection();
  const works = journalOrder(objects, site.featured);
  const index = works.findIndex((work) => work.slug === object.slug);
  const next = works[(index + 1) % works.length];
  const image = useBaseUrl(object.image ? `/img/collection/${object.image}` : '/');
  const title = displayTitle(object);
  const category = categoryLabel(categories, object.category);
  const dims = fmtDimensions(object.dimensions);
  const nat = artistLine(object.artist);
  const artist = displayArtist(object);
  const wall = WALL_LABEL[object.location?.wall];
  const onView = object.status === 'on-view';
  const surveyWall = object.status === 'draft' && wall && object.location.along_ft == null;
  const related = objects.filter((o) => o.slug !== object.slug).slice(0, 4);
  const description = paragraphs(object.description);
  const bio = paragraphs(object.artist_bio);
  const cite = [object.artist?.name, title, object.date].filter(Boolean);

  return (
    <Layout
      title={`${title}${object.artist?.name ? `, ${object.artist.name}` : ''}`}
      description={object.label || undefined}>
      <main>
        <section className="jw-index" key={object.slug}>
          <aside>
            <p className="jw-kicker">
              {category}　/　{String(index + 1).padStart(2, '0')}
            </p>
            <h1>{title}</h1>
            {(artist || nat || object.date) && (
              <p>
                {artist}
                {artist && (nat || object.date) && <br />}
                {[nat, object.date].filter(Boolean).join(' · ')}
              </p>
            )}
            <div className="jw-facts">
              {[object.series, object.medium, dims, object.credit_line, object.accession_number]
                .filter(Boolean)
                .map((line) => (
                  <div key={line}>{line}</div>
                ))}
            </div>
            {object.label && <p>{object.label}</p>}
            {object.room_key && (
              <p><Link to={`/gallery?work=${object.slug}`}>Find in the 3D gallery →</Link></p>
            )}
            {object.category === 'numismatics' && <p><Link to="/coins">Explore the coin case →</Link></p>}
            {object.status === 'draft' && <p>Cataloguing in progress</p>}
            <AudioGuide object={object} />
            <a href="#details">Object details ↓</a>
          </aside>
          {object.image ? (
            <Viewer image={image} title={title} alt={object.image_alt} note={object.image_note} />
          ) : (
            <div className="jw-awaiting">Photograph to come</div>
          )}
        </section>
        <nav className="jw-wide jw-pager" aria-label="Browse works">
          <Link to="/collection">← Collection</Link>
          {works.length > 1 && (
            <Link to={`/collection/${next.slug}`}>
              Next　/　<i>{displayTitle(next)}</i> →
            </Link>
          )}
        </nav>
        <div className="jw-container">
          <div className="jw-object__body">
            <div className="jw-object__text">
              {description.length > 0 && (
                <section>
                  <h2>About this work</h2>
                  {description.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </section>
              )}
              {bio.length > 0 && (
                <section>
                  <h2>About the artist</h2>
                  {bio.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </section>
              )}
              {object.references?.length > 0 && (
                <section>
                  <h2>Further reading</h2>
                  <ul>
                    {object.references.map(({title, url}) => (
                      <li key={url}><a href={url}>{title}</a></li>
                    ))}
                  </ul>
                </section>
              )}
              {object.audio?.transcript && (
                <section>
                  <h2>Audio transcript</h2>
                  {paragraphs(object.audio.transcript).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </section>
              )}
              {description.length === 0 && bio.length === 0 && (
                <section>
                  <h2>About this work</h2>
                  <p className="jw-muted">This record is being catalogued.</p>
                </section>
              )}
            </div>

            <section className="jw-object__details-table" id="details">
              <h2>Object details</h2>
              <dl className="jw-dl">
                <Detail term="Artist">{object.artist?.name}</Detail>
                <Detail term="Title">
                  <i>{title}</i>
                </Detail>
                <Detail term="Series">{object.series}</Detail>
                <Detail term="Date">{object.date}</Detail>
                <Detail term="Medium">{object.medium}</Detail>
                <Detail term="Dimensions">{dims}</Detail>
                <Detail term="Category">{category}</Detail>
                <Detail term="Credit line">{object.credit_line}</Detail>
                <Detail term="Accession no.">{object.accession_number}</Detail>
                <Detail term="Location">
                  {onView && wall ? `${wall}${object.location.position_confirmed ? '' : ' (provisional)'}` : null}
                </Detail>
                <Detail term="Survey">{surveyWall ? `${wall} (provisional)` : null}</Detail>
                <Detail term="Provenance">{object.provenance}</Detail>
              </dl>
              {object.map_number && <Link to="/#map">Gallery map · No. {object.map_number}</Link>}
              {cite.length > 1 && (
                <p className="jw-cite">
                  <strong>Cite this record</strong>
                  <br />
                  {object.artist?.name ? `${object.artist.name}, ` : ''}
                  <i>{title}</i>
                  {object.date ? `, ${object.date.charAt(0).toLowerCase()}${object.date.slice(1)}` : ''}. The Jones
                  &amp; Wilson Collection{object.accession_number ? `, ${object.accession_number}` : ''}.
                </p>
              )}
            </section>
          </div>

          {related.length > 0 && (
            <section className="jw-section">
              <h2 className="jw-rule-heading">Also in the collection</h2>
              <div className="jw-grid">
                {related.map((o) => (
                  <ArtworkCard key={o.slug} object={o} categories={categories} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </Layout>
  );
}
