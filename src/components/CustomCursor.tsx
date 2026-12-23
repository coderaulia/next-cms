'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type CursorMode = 'default' | 'link' | 'view';

const CursorCtx = createContext<{ setMode: (m: CursorMode) => void }>({ setMode: () => {} });

export function useCursorMode() {
  return useContext(CursorCtx);
}

export function CustomCursorProvider({ children }: { children: React.ReactNode }) {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [mode, setMode] = useState<CursorMode>('default');
  const [enabled, setEnabled] = useState(false);

  // Only for a real mouse: touch screens keep their normal behaviour.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const onChange = () => setEnabled(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    const onOver = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('[data-cursor="view"]')) setMode('view');
      else setMode(target?.closest('a, button, summary, label, [role="button"]') ? 'link' : 'default');
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
    };
  }, [enabled]);

  const size = mode === 'view' ? 88 : mode === 'link' ? 40 : 16;

  return (
    <CursorCtx.Provider value={{ setMode }}>
      <div className={enabled ? 'v-cursor-none' : undefined}>{children}</div>
      {enabled && (
        <div
          aria-hidden
          style={{
            position: 'fixed',
            left: pos.x,
            top: pos.y,
            width: size,
            height: size,
            borderRadius: 999,
            pointerEvents: 'none',
            transform: 'translate(-50%, -50%)',
            transition: 'width 0.25s cubic-bezier(.2,.8,.2,1), height 0.25s cubic-bezier(.2,.8,.2,1)',
            zIndex: 9999,
            // Inverting what is underneath keeps the pointer visible on every brand colour and never hides a label.
            mixBlendMode: mode === 'view' ? 'normal' : 'difference',
            background: mode === 'view' ? '#1d1333' : '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 16,
            fontWeight: 600
          }}
        >
          {mode === 'view' ? 'View' : null}
        </div>
      )}
    </CursorCtx.Provider>
  );
}
