import { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import {
  getConceptMastery,
  MASTERY_EVENT,
  recordCheckAnswer,
} from '../../utils/masteryProgress';

interface QuickCheckProps {
  conceptId: string;
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuickCheck({
  conceptId,
  id,
  question,
  options,
  correctIndex,
  explanation,
}: QuickCheckProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => {
    const saved = getConceptMastery(conceptId).checks[id];
    return saved ? saved.selectedIndex : null;
  });

  useEffect(() => {
    const sync = () => {
      const saved = getConceptMastery(conceptId).checks[id];
      setSelectedIndex(saved ? saved.selectedIndex : null);
    };
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, [conceptId, id]);

  const hasAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === correctIndex;

  function handleSelect(index: number) {
    setSelectedIndex(index);
    recordCheckAnswer(conceptId, id, index, index === correctIndex);
  }

  function handleRetry() {
    setSelectedIndex(null);
  }

  return (
    <div
      className={`quick-check ${
        hasAnswered
          ? isCorrect
            ? 'quick-check--correct'
            : 'quick-check--wrong'
          : ''
      }`}
    >
      <div className="quick-check__header">
        <span className="quick-check__kicker mono">
          <HelpCircle size={13} aria-hidden="true" />
          <span>Predict &amp; Verify</span>
        </span>
        {hasAnswered && (
          <span
            className={`quick-check__status mono ${
              isCorrect
                ? 'quick-check__status--ok'
                : 'quick-check__status--err'
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 size={13} aria-hidden="true" /> Correct
              </>
            ) : (
              <>
                <XCircle size={13} aria-hidden="true" /> Not quite
              </>
            )}
          </span>
        )}
      </div>

      <p className="quick-check__question">{question}</p>

      <div className="quick-check__options" role="radiogroup" aria-label={question}>
        {options.map((opt, idx) => {
          const isChosen = selectedIndex === idx;
          const isRightOption = idx === correctIndex;
          let stateClass = '';
          if (hasAnswered) {
            if (isChosen && isRightOption) {
              stateClass = 'quick-check__opt--correct';
            } else if (isChosen && !isRightOption) {
              stateClass = 'quick-check__opt--wrong';
            } else if (isCorrect && isRightOption) {
              stateClass = 'quick-check__opt--correct';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={isChosen}
              className={`quick-check__opt ${stateClass}`}
              onClick={() => handleSelect(idx)}
            >
              <span className="quick-check__letter mono">
                {OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <span className="quick-check__opt-text">{opt}</span>
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <div className="quick-check__feedback">
          <p>{explanation}</p>
          {!isCorrect && (
            <button
              type="button"
              className="btn quick-check__retry"
              onClick={handleRetry}
            >
              <RotateCcw size={12} /> Try another answer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
