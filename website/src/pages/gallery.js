import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useLocation} from '@docusaurus/router';
import {displayTitle, useCollection, WALL_LABEL} from '@site/src/lib/collection';
import RoomViewer, {useRoomView, ViewControls} from '@site/src/components/RoomViewer';
import styles from './rooms.module.css';

const name = (o) => displayTitle(o).replace(/^\[|\]$/g, '');

function Measurements({survey: s, mode, unit}) {
  const fmt = (...values) => values.map((n) => unit === 'mm' ? n : (n / 25.4).toFixed(1)).join(' × ') + ' ' + unit;
  const win = s.windows[mode];
  const v = s.vanity;
  return (
    <dl className={styles.sizes}>
      <dt>Main floor</dt><dd>{fmt(s.width, s.depth)}</dd>
      <dt>Ceiling height</dt><dd>{fmt(s.height)}</dd>
      <dt>East recess</dt><dd>{fmt(s.recess.depth)}</dd>
      <dt>South span</dt><dd>{fmt(s.width + s.recess.depth)}</dd>
      {win && <><dt>Window</dt><dd>{fmt(win.width, win.height)}</dd>
        <dt>Sill height</dt><dd>{fmt(win.sill)}</dd>
        <dt>Glass setback</dt><dd>{fmt(win.reveal)}</dd></>}
      {mode === 'east' && <><dt>Door opening</dt><dd>{fmt(s.door.width, s.door.height)}</dd></>}
      {mode === 'north' && <><dt>Vanity footprint</dt><dd>{fmt(v.width, v.depth)}</dd>
        <dt>Counter height</dt><dd>{fmt(v.height)}</dd>
        <dt>Basin opening</dt><dd>{fmt(s.basin.width, s.basin.depth)}</dd></>}
      {mode === 'ceiling' && <><dt>Light diameter</dt><dd>{fmt(s.ceiling_light.diameter)}</dd>
        <dt>From west wall</dt><dd>{fmt(s.ceiling_light.east)}</dd>
        <dt>From north wall</dt><dd>{fmt(s.ceiling_light.south)}</dd></>}
    </dl>
  );
}

export default function Gallery() {
  const {gallery: {survey}, room, objects, coinCase} = useCollection();
  const {search} = useLocation();
  const viewer = useRoomView();
  const {slug, view: {mode}, change} = viewer;
  const [unit, setUnit] = useState('mm');
  const model = useBaseUrl('/models/gallery.glb');
  const images = useBaseUrl('/img/collection/');
  const work = objects.find((o) => o.slug === slug);
  const active = work?.location.wall || (slug === 'coin-case' ? 'south' : null);
  const placement = room[active]?.[work?.room_key ?? slug];
  const format = (n) => unit === 'mm' ? n + ' mm' : (n / 25.4).toFixed(1) + ' in';

  // Apply query parameters after hydration so static and initial HTML agree.
  useEffect(() => {
    const params = new URLSearchParams(search);
    const id = params.get('work');
    const item = objects.find((o) => o.slug === id && o.room_key);
    const wall = params.get('wall');
    const view = params.get('view');
    if (item) change(item.location.wall, id);
    else if (id === 'coin-case') change('south', id);
    else if (Object.hasOwn(WALL_LABEL, wall)) change(wall);
    else if (view === 'plan' || view === 'ceiling') change(view);
    else change('overview');
  }, [search, objects, change]);

  return (
    <Layout title="3D gallery" description="Explore the collection wall by wall in a reconstruction of the room.">
      <main className={`jw-wide ${styles.page}`}>
        <p className="jw-kicker">Room study　 /　 Scan estimates</p>
        <h1>The gallery in 3D</h1>
        <ViewControls room={viewer} />
        <div className={styles.study}>
          <RoomViewer room={viewer} />
          <aside>
            <div aria-live="polite">
              {placement ? (
                <div className={styles.selection}>
                  {work && <img src={images + work.image} alt={work.image_alt} />}
                  <p className="jw-kicker">{WALL_LABEL[active]}</p>
                  <h3>{work ? name(work) : coinCase.title}</h3>
                  <p>{work?.category === 'numismatics' ? 'Case centre' : 'Centre'} about {format(placement[0])} from the {['north','south'].includes(active) ? 'west' : 'north'} end, {format(placement[1])} above the floor.</p>
                  <p>{work?.category === 'numismatics' ? 'Case' : 'Display'} width × height, approximately {format(placement[2])} × {format(placement[3])}.</p>
                  <Link to={work ? `/collection/${work.slug}` : '/coins'}>{work ? 'Open record' : 'Browse the case'} →</Link>
                </div>
              ) : null}
            </div>
            <div className={styles.heading}>
              <h2>Dimensions</h2>
              <button className="jw-chip" onClick={() => setUnit(unit === 'mm' ? 'in' : 'mm')}>
                {unit === 'mm' ? 'Show inches' : 'Show mm'}
              </button>
            </div>
            <Measurements survey={survey} mode={mode} unit={unit} />
            <p className={styles.hint}>Approximate dimensions from the room scan. Frame sizes, finishes and placements are provisional.</p>
            {!placement && <Link to="/coins">Explore the coin case →</Link>}
          </aside>
        </div>
        <div className={styles.heading}>
          <h2>Works by wall</h2>
          <a href={model} download>Download model (.glb)</a>
        </div>
        <div className={styles.walls}>
          {Object.entries(room).map(([side, items]) => (
            <section key={side}>
              <h3>{WALL_LABEL[side]}</h3>
              {Object.keys(items).map((id) => (
                <button key={id} aria-pressed={id === slug} onClick={() => {
                  change(side, id);
                  viewer.stage.current.scrollIntoView({block: 'center'});
                }}>{id === 'coin-case' ? 'Small change · Coin case' : name(objects.find((o) => o.slug === id))}</button>
              ))}
            </section>
          ))}
        </div>
      </main>
    </Layout>
  );
}
