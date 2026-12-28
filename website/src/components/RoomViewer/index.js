import React, {useCallback, useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useCollection, WALL_LABEL} from '@site/src/lib/collection';
import styles from './styles.module.css';

const views = {overview: 'Orbit', ...WALL_LABEL, plan: 'Floor plan', ceiling: 'Ceiling'};

export function useRoomView() {
  const [view, setView] = useState({mode: 'overview'});
  const [slug, pick] = useState(null);
  const stage = useRef(null);

  // Changing the camera and picking an object are separate. A click on the
  // model keeps the visitor's camera, while a catalogue link frames the work.
  const change = useCallback((mode, focus = null) => {
    setView({mode, focus});
    pick(focus);
  }, []);

  return {view, slug, pick, change, stage};
}

export function ViewControls({room}) {
  return (
    <div className="jw-chips" role="group" aria-label="Gallery views">
      {Object.entries(views).map(([key, label]) => (
        <button key={key} className="jw-chip" aria-pressed={key === room.view.mode}
          onClick={() => room.change(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function RoomViewer({room, onClose}) {
  const {gallery: {survey}} = useCollection();
  const {view, slug, pick, change, stage} = room;
  const [phase, setPhase] = useState('loading');
  const model = useBaseUrl('/models/gallery.glb');
  const preview = useBaseUrl('/img/gallery.png');
  const canvas = useRef(null);
  const viewer = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fail = () => { if (!cancelled) setPhase('error'); };
    import('@site/src/lib/room').then(({createViewer}) => {
      if (cancelled) return;
      viewer.current = createViewer(canvas.current, model, survey, pick, () => setPhase('ready'), fail);
    }).catch(fail);
    return () => {
      cancelled = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [model, survey, pick]);

  useEffect(() => {
    if (phase === 'ready') viewer.current.view(view.mode, view.focus);
  }, [view, phase]);

  useEffect(() => {
    if (phase === 'ready') viewer.current.select(slug);
  }, [slug, phase]);

  return (
    <div className={onClose ? styles.embedded : undefined}>
      <div className={styles.stage} ref={stage}>
        <canvas ref={canvas} role="img" aria-label={`3D model of the gallery, ${views[view.mode]}`} />
        {phase !== 'ready' && (
          <>
            <img className={styles.preview} src={preview} alt="Cutaway showing the north and west walls" />
            <p role="status">{phase === 'loading' ? 'Loading the gallery…' :
              '3D view unavailable. Use the gallery map to browse the collection.'}</p>
          </>
        )}
        <div className={styles.tools} data-gallery-controls="">
          {phase === 'ready' && (
            <>
              <button aria-label="Zoom in" onClick={() => viewer.current.zoom(1.35)}>+</button>
              <button aria-label="Zoom out" onClick={() => viewer.current.zoom(1 / 1.35)}>−</button>
              <button onClick={() => change(view.mode)}>Reset</button>
            </>
          )}
          {onClose && <button onClick={onClose}>Close</button>}
        </div>
      </div>
      {phase === 'ready' && (
        <p className={styles.hint}>Drag to {view.mode === 'overview' ? 'rotate' : 'pan'}. Pinch or scroll to zoom. Select a work for details.</p>
      )}
    </div>
  );
}
