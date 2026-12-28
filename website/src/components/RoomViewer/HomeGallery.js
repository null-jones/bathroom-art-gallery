import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {displayTitle, useCollection, WALL_LABEL} from '@site/src/lib/collection';
import RoomViewer, {useRoomView, ViewControls} from './index';
import styles from './styles.module.css';

export default function HomeGallery() {
  const {objects, coinCase} = useCollection();
  const [open, setOpen] = useState(false);
  const preview = useBaseUrl('/img/gallery.png');
  const intro = useRef(null);
  const poster = useRef(null);
  const room = useRoomView();
  const work = objects.find((o) => o.slug === room.slug);
  const title = work ? displayTitle(work).replace(/^\[|\]$/g, '') : coinCase.title;
  const mode = room.view.mode;
  const target = room.slug ? `?work=${room.slug}` : WALL_LABEL[mode] ? `?wall=${mode}` :
    mode === 'overview' ? '' : `?view=${mode}`;

  useEffect(() => {
    if (open) {
      const firstView = intro.current.querySelector('button');
      firstView.focus({preventScroll: true});
      if (window.matchMedia('(max-width: 840px)').matches) {
        firstView.scrollIntoView({block: 'start'});
      }
    }
  }, [open]);

  function close() {
    room.change('overview');
    setOpen(false);
    requestAnimationFrame(() => poster.current?.focus());
  }

  return (
    <section className="jw-wide jw-section jw-walk" id="walk" aria-labelledby="walk-heading">
      <div ref={intro} className={styles.intro}>
        <p className="jw-kicker">Inside the collection</p>
        <h2 id="walk-heading">Explore the gallery</h2>
        {open ? <ViewControls room={room} /> : (
          <p className="jw-lede">
            Turn the room to see how the works hang together. Select a piece to read its story
            or open the full gallery for dimensions from the room scan.
          </p>
        )}
      </div>
      {open ? (
        <div className={styles.exhibit}>
          <RoomViewer room={room} onClose={close} />
          <div aria-live="polite">
            {room.slug && (
              <Link className={styles.record} to={work ? `/collection/${work.slug}` : '/coins'}>
                <strong>{title}</strong><span>{work ? 'Open record' : 'Browse the case'} →</span>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <button ref={poster} type="button" className={`${styles.exhibit} ${styles.poster}`} onClick={() => setOpen(true)}>
          <img src={preview} loading="lazy" alt="" width="792" height="624" />
          <span>Explore in 3D <span aria-hidden="true">↻</span></span>
        </button>
      )}
      <div className={styles.links}>
        <Link className="jw-pill" to={`/gallery${target}`}>Open full gallery <span aria-hidden="true">↗</span></Link>
        <p><Link to="/coins">Small change · Explore the coin case</Link></p>
      </div>
    </section>
  );
}
