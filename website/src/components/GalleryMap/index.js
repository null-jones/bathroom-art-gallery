import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {categoryLabel, displayArtist, displayTitle, WALL_LABEL} from '@site/src/lib/collection';

// Millimetres from the north-west corner, shared by the plan and pins.
function projection(s) {
  const scale = Math.min(470 / (s.width + s.recess.depth), 275 / s.depth);
  return {scale, x: (600 - (s.width + s.recess.depth) * scale) / 2, y: (420 - s.depth * scale) / 2};
}

function markerPosition(location, s) {
  const {scale, x, y} = projection(s);
  const along = location.along_ft * 304.8;
  const points = {
    north: [along, 0],
    south: [along, s.depth],
    west: [0, along],
    east: [s.width + (along >= s.recess.start ? s.recess.depth : 0), along],
  };
  const [dx, dy] = points[location.wall];
  return {left: `${(x + dx * scale) / 6}%`, top: `${(y + dy * scale) / 4.2}%`};
}

function Plan({survey: s}) {
  const {scale, x, y} = projection(s);
  const {width: w, depth: d, recess: r, door, vanity: v, toilet: t, mirror: m} = s;
  const east = w + r.depth;
  const note = {fontFamily: 'var(--jw-font-text)', fontSize: 14, fill: 'var(--jw-ink)'};
  return (
    <svg viewBox="0 0 600 420" role="img" aria-label="Estimated floor plan with the vanity and toilet to the north, a recessed east entrance and two narrow windows.">
      <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--jw-ink-muted)" strokeWidth="8" fill="none">
        <rect x={t.centre - t.width / 2} y="28" width={t.width} height="190" rx="24" />
        <ellipse cx={t.centre} cy={t.depth - 236} rx={t.width * .45} ry="236" />
        <rect x={v.start} y="0" width={v.width} height={v.depth} fill="var(--jw-paper-shade)" />
        <ellipse cx={s.basin.centre} cy={s.basin.projection} rx={s.basin.width / 2} ry={s.basin.depth / 2} />
        <path d={`M0 0 H${w} V${r.start} H${east} V${door.start} M${east} ${door.start + door.width} V${d} H0 V0`}
          stroke="var(--jw-ink)" strokeWidth="32" />
        <path d={`M${m.start} 30 h${m.width}`} stroke="var(--jw-orchid)" strokeWidth="22" />
        {Object.entries(s.windows).map(([side, win]) => (
          <rect key={side} x={(side === 'east' ? w : 0) - 20} y={win.start} width="40" height={win.width} fill="var(--jw-paper)" />
        ))}
        <path d={`M${east} ${door.start} v${door.width}`} strokeDasharray="25 16" />
      </g>
      <g textAnchor="middle" style={note}>
        <text x={x + t.centre * scale} y={y + t.depth * scale + 18}>Toilet</text>
        <text x={x + (v.start + v.width/2) * scale} y={y + v.depth * scale + 18}>Vanity</text>
        <text x={600-x-48} y={y + (door.start + door.width/2) * scale}>Entrance</text>
        <text x="300" y="42">NORTH · {w} mm</text>
        <text x="300" y="391">SOUTH · {east} mm</text>
        <text transform="translate(34 210) rotate(-90)">WEST · {d} mm</text>
        <text transform="translate(572 210) rotate(90)">EAST</text>
      </g>
    </svg>
  );
}

export default function GalleryMap({objects, categories, gallery}) {
  const [selected, setSelected] = useState('all');
  const located = objects.filter((o) => WALL_LABEL[o.location?.wall]);
  const placed = located.filter((o) => o.map_number).sort((a, b) => a.map_number - b.map_number);
  const isActive = (o) => selected === 'all' || o.category === selected;
  const unmeasured = located.filter((o) => !o.map_number && isActive(o));
  const count = placed.filter(isActive).length + unmeasured.length;
  const selectedLabel = selected === 'all' ? null : categoryLabel(categories, selected);
  const countLabel = selectedLabel
    ? count
      ? `${count} ${count === 1 ? 'work' : 'works'} in ${selectedLabel}`
      : `No mapped works in ${selectedLabel}`
    : `${count} ${count === 1 ? 'work' : 'works'} with a recorded wall`;
  const confirmed = located.every((o) => o.location.position_confirmed);

  return (
    <div>
      <div className="jw-chips" role="group" aria-label="Filter by category">
        {[
          {key: 'all', label: 'All works'},
          ...categories.filter((c) => located.some((o) => o.category === c.key)),
        ].map((c) => (
          <button
            key={c.key}
            type="button"
            className="jw-chip"
            aria-pressed={selected === c.key}
            onClick={() => setSelected(c.key)}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="jw-map">
        <figure className="jw-map__plan">
          <div className="jw-map__canvas">
            <Plan survey={gallery.survey} />
            {placed.map((o) => (
              <Link
                key={o.slug}
                to={`/collection/${o.slug}`}
                className={`jw-marker ${isActive(o) ? '' : 'jw-marker--dim'}`}
                style={markerPosition(o.location, gallery.survey)}
                aria-label={`${o.map_number}: ${displayTitle(o)}`}>
                {o.map_number}
              </Link>
            ))}
          </div>
          <figcaption>
            Double lines mark windows. The dashed line marks the door. Scan estimates include a{' '}
            {gallery.survey.recess.depth} mm recess and a {gallery.survey.height} mm ceiling.{' '}
            <Link to="/gallery">View the 3D model</Link>.
            {!confirmed && ' Positions are provisional. Only works with a recorded distance along the wall have pins.'}
          </figcaption>
        </figure>
        <div className="jw-map__list">
          <p className="jw-muted" aria-live="polite">
            {countLabel}
          </p>
          <ol>
            {placed.map((o) => (
              <li key={o.slug} className={isActive(o) ? '' : 'jw-dim'}>
                <span className={`jw-marker jw-marker--static ${isActive(o) ? '' : 'jw-marker--dim'}`}>
                  {o.map_number}
                </span>
                <Link to={`/collection/${o.slug}`}>
                  <i>{displayTitle(o)}</i>
                  <br />
                  <span className="jw-muted">
                    {[
                      displayArtist(o),
                      categoryLabel(categories, o.category),
                      WALL_LABEL[o.location.wall],
                      o.status === 'draft' && 'In cataloguing',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          {unmeasured.length > 0 && <p className="jw-muted">Awaiting measurements</p>}
          {Object.entries(WALL_LABEL).map(([wall, label]) => {
            const works = unmeasured.filter((o) => o.location.wall === wall);
            if (!works.length) return null;
            return (
              <details key={wall}>
                <summary>{label} ({works.length})</summary>
                <Link to={`/gallery?wall=${wall}`}>See this wall in 3D →</Link>
                <ul>
                  {works.map((o) => (
                    <li key={o.slug}>
                      <Link to={`/collection/${o.slug}`}>{displayTitle(o)}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
