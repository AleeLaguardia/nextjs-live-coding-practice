'use client';

import { useState } from 'react';

export function StaffPickBadge({ bookId }: { bookId: string }) {
  const [open, setOpen] = useState(false);
  const staffPicks = (process.env.STAFF_PICK_IDS ?? '').split(',').map((id) => id.trim());

  if (!staffPicks.includes(bookId)) return null;

  return (
    <span className="staff-pick">
      <button type="button" className="staff-pick-button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        ★ Staff pick
      </button>
      {open && <span className="staff-pick-tooltip">Chosen by the library team this month.</span>}
    </span>
  );
}
