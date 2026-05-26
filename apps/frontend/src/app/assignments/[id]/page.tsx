'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  SocketEvents,
  type AssignmentDocument,
  type JobDonePayload,
  type JobFailedPayload,
  type JobProgressPayload,
  type JobQueuedPayload,
} from '@vedaai/shared';
import { fetchAssignment, pdfUrl, regenerate } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useJobStore } from '@/store/jobStore';
import { QuestionPaper } from '@/components/QuestionPaper';

export default function AssignmentPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [assignment, setAssignment] = useState<AssignmentDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const job = useJobStore();

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load(): Promise<void> {
      try {
        const data = await fetchAssignment(id);
        if (!active) return;
        setAssignment(data);
        setLoading(false);
      } catch (e) {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Failed to load');
        setLoading(false);
      }
    }
    void load();

    const socket = getSocket();
    socket.emit(SocketEvents.Subscribe, { assignmentId: id });

    const onQueued = (p: JobQueuedPayload): void => {
      if (p.assignmentId !== id) return;
      job.setQueued(p);
    };
    const onProgress = (p: JobProgressPayload): void => {
      if (p.assignmentId !== id) return;
      job.setProgress(p.progress, p.message);
    };
    const onDone = (p: JobDonePayload): void => {
      if (p.assignmentId !== id) return;
      job.setDone(p.resultUrl);
      void load();
    };
    const onFailed = (p: JobFailedPayload): void => {
      if (p.assignmentId !== id) return;
      job.setFailed(p.error);
      void load();
    };

    socket.on(SocketEvents.JobQueued, onQueued);
    socket.on(SocketEvents.JobProgress, onProgress);
    socket.on(SocketEvents.JobDone, onDone);
    socket.on(SocketEvents.JobFailed, onFailed);

    return () => {
      active = false;
      socket.emit(SocketEvents.Unsubscribe, { assignmentId: id });
      socket.off(SocketEvents.JobQueued, onQueued);
      socket.off(SocketEvents.JobProgress, onProgress);
      socket.off(SocketEvents.JobDone, onDone);
      socket.off(SocketEvents.JobFailed, onFailed);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <p className="max-w-5xl mx-auto px-6 py-10">Loading…</p>;
  if (error) return <p className="max-w-5xl mx-auto px-6 py-10 text-red-600">{error}</p>;
  if (!assignment) return null;

  const status = assignment.status;
  const showProgress =
    status === 'queued' || status === 'active' || job.status === 'queued' || job.status === 'active';

  async function onRegenerate(): Promise<void> {
    try {
      const { jobId, assignmentId } = await regenerate(id);
      job.setQueued({ jobId, assignmentId });
      const fresh = await fetchAssignment(id);
      setAssignment(fresh);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Regenerate failed');
    }
  }

  return (
    <section className="max-w-4xl mx-auto px-6 py-10">
      <div className="no-print flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">{assignment.title}</h1>
          <p className="text-sm text-slate-500">
            {assignment.subject ?? 'Subject?'} · {assignment.className ?? 'Class?'} · due{' '}
            {new Date(assignment.dueDate).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onRegenerate}
            className="px-3 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-50"
          >
            Regenerate
          </button>
          {status === 'completed' && (
            <a
              href={pdfUrl(id)}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-md bg-veda-600 text-white text-sm hover:bg-veda-700"
            >
              Download PDF
            </a>
          )}
        </div>
      </div>

      {showProgress && (
        <div className="no-print mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm font-medium text-amber-800">
            {job.message ?? 'Working on your paper…'}
          </p>
          <div className="mt-2 w-full bg-amber-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-amber-500 h-2 transition-all"
              style={{ width: `${Math.min(100, job.progress || 0)}%` }}
            />
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="no-print mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          <strong>Generation failed.</strong> {assignment.errorMessage}
        </div>
      )}

      {assignment.generatedPaper ? (
        <QuestionPaper paper={assignment.generatedPaper} />
      ) : (
        !showProgress && (
          <p className="text-slate-500">No paper generated yet. Try regenerating.</p>
        )
      )}
    </section>
  );
}
