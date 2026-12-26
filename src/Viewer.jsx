import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon, IconButton } from './Icon.jsx';
import { closeLayer, navigate } from './navigation.js';
import { media } from './media.js';

export function Viewer({ label, close, step, children, type }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  function onKeyDown(event) {
    if (!step || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
  function swipe(event) {
    if (!step || !touch.current || event.touches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - touch.current.clientX;
    const dy = clientY - touch.current.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }
  return (
    <dialog ref={dialog} aria-label={label} className={'viewer ' + type}
      onKeyDown={onKeyDown} onCancel={event => { event.preventDefault(); close(); }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={swipe} onClick={event => { if (event.target === dialog.current) close(); }}>
      <div className="viewer-inner">
        <IconButton className="close" icon="close" label="关闭" onClick={close} />
        {children}
      </div>
    </dialog>
  );
}


export function Copy({ label, value, route, className = 'action-link' }) {
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState('');
  const field = useRef(null);
  useEffect(() => {
    if (manual) field.current?.select();
    if (!status) return;
    const timeout = setTimeout(() => setStatus(''), 2200);
    return () => clearTimeout(timeout);
  }, [status, manual]);
  useEffect(() => { setStatus(''); setManual(''); }, [route, value]);
  async function copy() {
    // A file:// link would leak the local folder and cannot open on another device.
    const offline = location.protocol === 'file:';
    const text = route ? (offline ? '' : location.href.split('#')[0]) + '#' + route : value;
    try {
      await navigator.clipboard.writeText(text);
      setManual('');
      setStatus(offline && route ? '已复制站内路径' : '已复制');
    } catch {
      setManual(text);
    }
  }
  return (
    <span className="copy-wrap">
      <button type="button" className={className} onClick={copy} title={label} aria-label={label}>
        <Icon name={status ? 'check' : 'copy'} size={16} />
        <span aria-live="polite">{status || label}</span>
      </button>
      {manual && <label className="copy-manual">请手动复制
        <input ref={field} value={manual} onFocus={e => e.target.select()} readOnly />
        <button onClick={() => setManual('')} aria-label="关闭复制框"><Icon name="close" size={17} /></button>
      </label>}
    </span>
  );
}

export function ImageViewer({ images, item, page }) {
  const index = images.findIndex(image => image.id === item);
  if (index === -1) return null;
  const current = images[index];
  const isArt = page === 'contact';
  const kind = isArt ? '人设图' : '照片';
  const path = media('assets/' + (isArt ? 'oc/' : '') + current.file);
  const step = direction => {
    const next = images[(index + direction + images.length) % images.length];
    navigate(page + '/' + next.id, { replace: true, layer: history.state?.layer === page });
  };
  return (
    <Viewer label={isArt ? 'Asker 人设图' : '照片预览'} type="photo-viewer" step={step}
      close={() => closeLayer(page)}>
      <img key={current.file} src={path} alt={current.alt} />
      <div className="viewer-controls">
        <IconButton icon="left" label={'上一张' + kind} onClick={() => step(-1)} />
        <span aria-live="polite">{current.caption}<small>{index + 1} / {images.length}</small></span>
        <IconButton icon="right" label={'下一张' + kind} onClick={() => step(1)} />
      </div>
      <div className="viewer-links">
        {current.id === 'palworld' && <a href="#games/palworld" className="action-link related">回到《幻兽帕鲁》短评 <Icon name="external" size={16} /></a>}
        <a href={path} className="action-link" target="_blank" rel="noopener">原图 <Icon name="external" size={16} /></a>
        <Copy label="复制链接" route={page + '/' + item} />
      </div>
    </Viewer>
  );
}
