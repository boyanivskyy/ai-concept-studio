import { useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2, Target } from 'lucide-react';
import {
  getConceptMastery,
  markMissionCompleted,
  MASTERY_EVENT,
} from '../../utils/masteryProgress';

export interface LabMission {
  conceptId: string;
  id: string;
  goal: string;
  completed: boolean;
  successNote: string;
}

interface InteractiveFrameProps {
  title: string;
  hint?: string;
  mission?: LabMission;
  children: ReactNode;
}

export function InteractiveFrame({
  title,
  hint,
  mission,
  children,
}: InteractiveFrameProps) {
  const [persistedDone, setPersistedDone] = useState<boolean>(() => {
    if (!mission) return false;
    return getConceptMastery(mission.conceptId).completedMissions.includes(
      mission.id
    );
  });

  // Sync if mastery is cleared or updated elsewhere
  useEffect(() => {
    if (!mission) return;
    const sync = () => {
      setPersistedDone(
        getConceptMastery(mission.conceptId).completedMissions.includes(
          mission.id
        )
      );
    };
    sync();
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, [mission?.conceptId, mission?.id]);

  // Persist mission completion the moment its live condition becomes true
  useEffect(() => {
    if (!mission || !mission.completed) return;
    markMissionCompleted(mission.conceptId, mission.id);
    setPersistedDone(true);
  }, [mission?.conceptId, mission?.id, mission?.completed]);

  const isSolved = Boolean(mission && (mission.completed || persistedDone));

  return (
    <div className="lab-frame">
      <div className="lab-frame__bar">
        <div className="lab-frame__title">
          <span className="lab-frame__dot" aria-hidden="true" />
          <span>{title}</span>
        </div>
        {hint && <span className="lab-frame__hint">{hint}</span>}
      </div>
      <div className="lab-frame__body">{children}</div>
      {mission && (
        <div
          className={`lab-mission ${isSolved ? 'lab-mission--done' : ''}`}
          role="status"
          aria-live="polite"
        >
          <div className="lab-mission__badge mono">
            {isSolved ? (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>MISSION SOLVED</span>
              </>
            ) : (
              <>
                <Target size={14} aria-hidden="true" />
                <span>LAB MISSION</span>
              </>
            )}
          </div>
          <div className="lab-mission__text">
            {isSolved ? mission.successNote : mission.goal}
          </div>
        </div>
      )}
    </div>
  );
}
