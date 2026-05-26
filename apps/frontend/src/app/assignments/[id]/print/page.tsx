'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchAssignment } from '@/lib/api';
import { QuestionPaper } from '@/components/QuestionPaper';
import type { AssignmentDocument } from '@vedaai/shared';

/**
 * Print-friendly route fetched by Puppeteer when generating the PDF.
 * Renders only the `<QuestionPaper>` with no app chrome and emits a
 * `[data-print-ready="true"]` marker once the data is loaded.
 */
export default function PrintPage() {
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<AssignmentDocument | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchAssignment(id)
      .then(setAssignment)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'));
  }, [id]);

  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;
  if (!assignment?.generatedPaper) {
    return <p style={{ padding: 24 }}>Loading paper…</p>;
  }

  return (
    <div data-print-ready="true">
      <QuestionPaper paper={assignment.generatedPaper} printMode />
    </div>
  );
}
