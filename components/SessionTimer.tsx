'use client';

import { useEffect, useState } from 'react';
import { formatDuration } from '@/lib/format';

export function SessionTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (running) setSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="timer">
      <span className="muted">Reading session</span>
      <span className="timer-value">{formatDuration(seconds)}</span>
      <button type="button" className="button button-small" onClick={() => setRunning((value) => !value)}>
        {running ? 'Pause' : 'Resume'}
      </button>
    </div>
  );
}
