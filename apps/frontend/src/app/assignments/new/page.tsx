'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAssignmentForm } from '@/store/assignmentFormStore';
import { useJobStore } from '@/store/jobStore';
import { createAssignment } from '@/lib/api';
import type { QuestionType } from '@vedaai/shared';

const QUESTION_TYPES: QuestionType[] = ['MCQ', 'Short', 'Long'];

export default function NewAssignmentPage() {
  const router = useRouter();
  const form = useAssignmentForm();
  const jobStore = useJobStore();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const errors = form.validate();

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'text/plain') {
      form.setField('sourceFileText', await file.text());
      return;
    }
    // For PDFs we keep this simple in the scaffold: prompt the user that
    // server-side extraction is recommended. The form still accepts text.
    if (file.type === 'application/pdf') {
      alert(
        'PDF upload selected — for production add server-side text extraction (e.g. pdf-parse). For now please paste extracted text in "Reference material" or upload a .txt file.',
      );
      return;
    }
    alert('Only .txt and .pdf files are supported.');
  }

  async function onSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (errors.length > 0) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        title: form.title,
        subject: form.subject || undefined,
        className: form.className || undefined,
        school: form.school || undefined,
        timeAllowed: form.timeAllowed || undefined,
        dueDate: new Date(form.dueDate).toISOString(),
        questionTypes: form.questionTypes,
        additionalInstructions: form.additionalInstructions || undefined,
        sourceFileText: form.sourceFileText || undefined,
      };
      const { assignmentId, jobId } = await createAssignment(payload);
      jobStore.setQueued({ assignmentId, jobId });
      form.reset();
      router.push(`/assignments/${assignmentId}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-semibold mb-6">Create new assignment</h1>

      <form onSubmit={onSubmit} className="space-y-5 bg-white border border-slate-200 rounded-lg p-6">
        <Field label="Title *">
          <input
            className="input"
            value={form.title}
            onChange={(e) => form.setField('title', e.target.value)}
            placeholder="e.g. Algebra Mid-Term"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Subject">
            <input
              className="input"
              value={form.subject}
              onChange={(e) => form.setField('subject', e.target.value)}
              placeholder="Mathematics"
            />
          </Field>
          <Field label="Class">
            <input
              className="input"
              value={form.className}
              onChange={(e) => form.setField('className', e.target.value)}
              placeholder="Grade 10"
            />
          </Field>
          <Field label="School">
            <input
              className="input"
              value={form.school}
              onChange={(e) => form.setField('school', e.target.value)}
              placeholder="VedaAI Sample School"
            />
          </Field>
          <Field label="Time allowed">
            <input
              className="input"
              value={form.timeAllowed}
              onChange={(e) => form.setField('timeAllowed', e.target.value)}
              placeholder="3 hours"
            />
          </Field>
        </div>

        <Field label="Due date *">
          <input
            type="datetime-local"
            className="input"
            value={form.dueDate}
            onChange={(e) => form.setField('dueDate', e.target.value)}
          />
        </Field>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700">Question types *</legend>
          {form.questionTypes.map((q, i) => (
            <div key={i} className="flex gap-3 items-end">
              <Field label="Type" inline>
                <select
                  className="input"
                  value={q.type}
                  onChange={(e) => form.updateQuestionType(i, { type: e.target.value as QuestionType })}
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Count" inline>
                <input
                  type="number"
                  min={1}
                  className="input w-24"
                  value={q.count}
                  onChange={(e) => form.updateQuestionType(i, { count: Number(e.target.value) })}
                />
              </Field>
              <Field label="Marks each" inline>
                <input
                  type="number"
                  min={1}
                  className="input w-24"
                  value={q.marksEach}
                  onChange={(e) => form.updateQuestionType(i, { marksEach: Number(e.target.value) })}
                />
              </Field>
              <button
                type="button"
                onClick={() => form.removeQuestionType(i)}
                disabled={form.questionTypes.length <= 1}
                className="text-sm text-red-600 hover:underline disabled:opacity-30"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => form.addQuestionType({ type: 'Short', count: 3, marksEach: 5 })}
            className="text-sm text-veda-600 hover:underline"
          >
            + Add another question type
          </button>
        </fieldset>

        <Field label="Additional instructions">
          <textarea
            className="input min-h-[80px]"
            value={form.additionalInstructions}
            onChange={(e) => form.setField('additionalInstructions', e.target.value)}
            placeholder="Focus on quadratic equations and word problems."
          />
        </Field>

        <Field label="Reference material (optional file upload)">
          <input type="file" accept=".pdf,.txt,text/plain,application/pdf" onChange={handleFile} />
          <textarea
            className="input min-h-[100px] mt-2"
            value={form.sourceFileText}
            onChange={(e) => form.setField('sourceFileText', e.target.value)}
            placeholder="Paste source text the AI should ground questions in (optional)."
          />
        </Field>

        {errors.length > 0 && (
          <ul className="text-sm text-red-600 list-disc list-inside">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        {submitError && <p className="text-sm text-red-600">{submitError}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            className="px-4 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-50"
            onClick={() => setShowPreview((v) => !v)}
          >
            {showPreview ? 'Hide preview' : 'Show preview'}
          </button>
          <button
            type="submit"
            disabled={submitting || errors.length > 0}
            className="px-5 py-2 rounded-md bg-veda-600 text-white text-sm font-medium hover:bg-veda-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Create assignment'}
          </button>
        </div>
      </form>

      {showPreview && (
        <pre className="mt-6 bg-slate-900 text-slate-100 text-xs p-4 rounded-lg overflow-auto">
          {JSON.stringify(
            {
              ...form,
              setField: undefined,
              addQuestionType: undefined,
              updateQuestionType: undefined,
              removeQuestionType: undefined,
              reset: undefined,
              validate: undefined,
            },
            null,
            2,
          )}
        </pre>
      )}

    </section>
  );
}

function Field({
  label,
  children,
  inline,
}: {
  label: string;
  children: React.ReactNode;
  inline?: boolean;
}) {
  return (
    <label className={inline ? 'flex flex-col text-xs text-slate-500' : 'block'}>
      <span className={inline ? 'mb-1' : 'block text-sm font-medium text-slate-700 mb-1'}>
        {label}
      </span>
      {children}
    </label>
  );
}
