import React, {useRef, useState} from 'react';

export default function Viewer({image, title, alt, note}) {
  const dialog = useRef(null);
  const [zoom, setZoom] = useState(false);
  return (
    <div className="jw-viewer">
      <button className="jw-enlarge" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
        <img src={image} alt={alt || title} />
        <span>{note && `${note} · `}＋ Enlarge image</span>
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setZoom(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}>
        <div className="jw-toolbar">
          <button onClick={() => setZoom(!zoom)}>{zoom ? 'Fit image' : 'Zoom in ＋'}</button>
          <button onClick={() => dialog.current.close()}>Close ×</button>
        </div>
        <div className="jw-zoom" tabIndex={0}>
          <img className={zoom ? 'is-zoomed' : ''} src={image} alt={alt || title} />
        </div>
      </dialog>
    </div>
  );
}
