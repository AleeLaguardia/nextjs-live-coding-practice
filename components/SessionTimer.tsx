'use client';

import { useEffect, useState } from 'react';
import { formatDuration } from '@/lib/format';

export function SessionTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="timer">
      <span className="muted" id="session-timer-label">
        Reading session
      </span>
      <span className="timer-value" role="timer" aria-labelledby="session-timer-label">
        {formatDuration(seconds)}
      </span>
      <button
        type="button"
        className="button button-small"
        aria-pressed={!running}
        onClick={() => setRunning((value) => !value)}
      >
        {running ? 'Pause' : 'Resume'}
      </button>
    </div>
  );
}
