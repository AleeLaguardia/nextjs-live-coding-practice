'use client';

import { useState } from 'react';

/** Presentational only: the server decides whether a book is a staff pick. */
export function StaffPickBadge() {
  const [open, setOpen] = useState(false);

  return (
    <span className="staff-pick">
      <button type="button" className="staff-pick-button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        ★ Staff pick
      </button>
      {open && <span className="staff-pick-tooltip">Chosen by the library team this month.</span>}
    </span>
  );
}
