'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listAssignments } from '@/lib/api';
import type { AssignmentDocument } from '@vedaai/shared';

export default function HomePage() {
  const [items, setItems] = useState<AssignmentDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listAssignments(1, 20)
      .then((r) => {
        if (!active) return;
        setItems(r.items);
        setLoading(false);
      })
      .catch((e) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Failed to load');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Assignments</h1>
        <Link
          href="/assignments/new"
          className="bg-veda-600 hover:bg-veda-700 text-white px-4 py-2 rounded-md text-sm"
        >
          + New assignment
        </Link>
      </div>

      {loading && <p className="text-slate-500">Loading…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && items.length === 0 && (
        <div className="border border-dashed border-slate-300 rounded-lg p-10 text-center text-slate-500">
          No assignments yet. Click <strong>New assignment</strong> to create one.
        </div>
      )}

      <ul className="space-y-3">
        {items.map((a) => (
          <li key={a._id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between">
            <div>
              <Link href={`/assignments/${a._id}`} className="font-medium text-veda-700 hover:underline">
                {a.title}
              </Link>
              <p className="text-xs text-slate-500">
                {a.subject ?? 'Subject?'} · {a.className ?? 'Class?'} · due {new Date(a.dueDate).toLocaleString()}
              </p>
            </div>
            <span className={statusClass(a.status)}>{a.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function statusClass(status: string): string {
  const base = 'text-xs px-2 py-1 rounded-full font-medium';
  switch (status) {
    case 'completed':
      return `${base} bg-emerald-100 text-emerald-700`;
    case 'failed':
      return `${base} bg-red-100 text-red-700`;
    case 'active':
      return `${base} bg-amber-100 text-amber-700`;
    default:
      return `${base} bg-slate-100 text-slate-700`;
  }
}
