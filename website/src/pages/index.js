import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import ExhibitionList from '@site/src/components/ExhibitionList';
import GalleryMap from '@site/src/components/GalleryMap';
import {displayTitle, useCollection} from '@site/src/lib/collection';

function Hero({featured, established, count}) {
  const image = useBaseUrl(featured ? `/img/collection/${featured.image}` : '/');
  const target = featured ? `/collection/${featured.slug}` : '/collection';
  return (
    <>
      <section className="jw-showcase">
        <div className="jw-wide jw-hero">
          <div>
            <p className="jw-kicker">On view　 /　 Private gallery{established && ` · Est. ${established}`}</p>
            <h1>
              The Jones
              <br />
              &amp; Wilson
              <br />
              Collection
            </h1>
            <p>
              {featured?.slug === 'sailboats'
                ? 'Start with a harbour painted by Ellie Jones’s great-grandmother, Imelda “Moe” Wellner.'
                : 'Discover the art and objects in our private collection.'}
            </p>
            <Link className="jw-pill" to={target}>
              Look closer <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {featured && (
            <figure>
              <Link className="jw-plate" to={target}>
                <img src={image} alt={featured.image_alt || displayTitle(featured)} />
              </Link>
              <figcaption>
                <i>{displayTitle(featured)}</i>　/　{featured.artist?.name || 'Artist unknown'}
              </figcaption>
            </figure>
          )}
        </div>
        <div className="jw-scallops" aria-hidden="true" />
      </section>
      <section className="jw-band--wall" id="collection">
        <div className="jw-wide jw-strip">
          <h2>
            {count === 2 ? 'Two' : count} {count === 1 ? 'work' : 'works'} on view
          </h2>
          <Link className="jw-pill" to="/collection">
            Explore the collection <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}

const SECTIONS = ['collection', 'map', 'exhibitions', 'walk', 'visit'];

export default function Home() {
  const {objects, categories, exhibitions, gallery, site} = useCollection();
  const brokenLinks = useBrokenLinks();
  SECTIONS.forEach((id) => brokenLinks.collectAnchor(id));
  const featured = objects.find((o) => o.slug === site.featured && o.image) || objects.find((o) => o.image);
  return (
    <Layout description="The Jones & Wilson Collection: a private collection of art and objects, catalogued and displayed to museum standards.">
      <main>
        <Hero
          featured={featured}
          established={site.established}
          count={objects.filter((o) => o.status === 'on-view').length}
        />

        <section className="jw-band jw-band--shade" id="map">
          <div className="jw-container jw-section">
            <div className="jw-rule-heading jw-rule-heading--row">
              <h2>Gallery map</h2>
            </div>
            <GalleryMap objects={objects} categories={categories} gallery={gallery} />
          </div>
        </section>

        <section className="jw-band jw-band--accent" id="exhibitions">
          <div className="jw-container jw-section">
            <p className="jw-eyebrow">Exhibitions</p>
            <h2>Temporary exhibitions</h2>
            <ExhibitionList exhibitions={exhibitions} />
          </div>
        </section>

        <section className="jw-container jw-section jw-walk" id="walk">
          <div>
            <p className="jw-eyebrow jw-eyebrow--accent">In preparation</p>
            <h2>Walk the gallery</h2>
            <p className="jw-lede">
              A three-dimensional capture of the gallery will let you look around the room, approach each work and
              open its catalogue record, wherever you are.
            </p>
          </div>
          <div className="jw-viewer-slot" aria-label="3D gallery viewer, in preparation">
            <img src={useBaseUrl('/img/favicon.svg')} alt="" aria-hidden="true" />
            <span className="jw-eyebrow">3D gallery viewer</span>
          </div>
        </section>

        <section className="jw-band jw-band--shade" id="visit">
          <div className="jw-container jw-section">
            <h2>Plan your visit</h2>
            <div className="jw-visit">
              <div>
                <h3>Hours</h3>
                <p>By appointment only.</p>
              </div>
              <div>
                <h3>Admission</h3>
                <p>By donation.</p>
              </div>
              <div>
                <h3>Audio guide</h3>
                <p>Tap your phone on the tag beside a work, or scan the code on its label.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
