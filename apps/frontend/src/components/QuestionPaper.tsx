import type { GeneratedQuestionPaper } from '@vedaai/shared';
import { DifficultyBadge } from './DifficultyBadge';

interface Props {
  paper: GeneratedQuestionPaper;
  /** When true, suppresses interactive chrome (used by the /print route). */
  printMode?: boolean;
}

export function QuestionPaper({ paper, printMode = false }: Props): JSX.Element {
  return (
    <article
      className={`paper bg-white ${
        printMode
          ? 'mx-auto max-w-[820px] p-10 font-serif text-[15px] leading-relaxed'
          : 'border border-slate-200 rounded-lg p-8 font-serif text-[15px] leading-relaxed shadow-sm'
      }`}
    >
      <header className="text-center border-b border-slate-300 pb-4 mb-6">
        <h1 className="text-xl font-bold uppercase tracking-wide">{paper.header.school}</h1>
        <p className="text-sm mt-1">
          {paper.header.subject} &middot; {paper.header.class}
        </p>
        <p className="text-sm">
          Time allowed: <strong>{paper.header.timeAllowed}</strong> &nbsp;|&nbsp; Max marks:{' '}
          <strong>{paper.header.maxMarks}</strong>
        </p>
      </header>

      <section className="mb-6 avoid-break">
        <div className="grid grid-cols-2 gap-y-2 gap-x-8 text-sm">
          {paper.studentInfo.map((label) => (
            <div key={label} className="flex items-end gap-2">
              <span className="font-medium whitespace-nowrap">{label}:</span>
              <span className="flex-1 border-b border-slate-400 h-4" />
            </div>
          ))}
        </div>
      </section>

      {paper.sections.map((section, sIdx) => (
        <section key={section.title} className={sIdx > 0 ? 'mt-8 avoid-break' : 'avoid-break'}>
          <h2 className="text-base font-bold uppercase tracking-wide border-b border-slate-300 pb-1">
            {section.title}
          </h2>
          <p className="text-xs italic text-slate-600 mb-3">{section.instruction}</p>
          <ol className="space-y-4">
            {section.questions.map((q) => (
              <li key={q.id} className="avoid-break">
                <div className="flex items-start gap-3">
                  <span className="font-semibold min-w-[2.5rem]">{q.id}.</span>
                  <div className="flex-1">
                    <p>{q.text}</p>
                    {q.options && q.options.length > 0 && (
                      <ol className="mt-2 ml-4 list-[lower-alpha] space-y-1">
                        {q.options.map((opt, i) => (
                          <li key={i}>{opt}</li>
                        ))}
                      </ol>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      <DifficultyBadge value={q.difficulty} />
                      <span>[{q.marks} mark{q.marks === 1 ? '' : 's'}]</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <footer className="mt-10 text-center text-xs text-slate-400 border-t border-slate-200 pt-3">
        — End of paper —
      </footer>
    </article>
  );
}
