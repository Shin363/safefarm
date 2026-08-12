"use client";

import {
  DemoState,
  INITIAL_STATE,
  MATERIALS,
  STORAGE_KEY,
  getNextAvailableTime,
  getPrimaryCourseForDate,
  toDateKey
} from "./demo-data";

export function getDemoState(): DemoState {
  if (typeof window === "undefined") return INITIAL_STATE;

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
    return INITIAL_STATE;
  }

  try {
    return JSON.parse(stored) as DemoState;
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
    return INITIAL_STATE;
  }
}

export function saveDemoState(state: DemoState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("safefarm-state-updated"));
}

export function completeWorker(token: string) {
  const state = getDemoState();
  const worker = state.workers.find((item) => item.token === token);
  const course = MATERIALS.find((item) => item.id === worker?.courseId);
  const completedAt = new Date().toISOString();

  const nextState: DemoState = {
    ...state,
    workers: state.workers.map((item) =>
      item.token === token
        ? {
            ...item,
            watchedMinutes: item.requiredMinutes,
            status: "completed",
            completedAt
          }
        : item
    ),
    history: worker
      ? [
          {
            id: `history-${worker.id}-${completedAt}`,
            workerNameLocal: worker.nameLocal,
            workerNameKr: worker.nameKr,
            farmName: worker.farmName,
            courseTitle: course?.titleKr ?? "안전교육",
            completedAt
          },
          ...state.history
        ]
      : state.history
  };

  saveDemoState(nextState);
  return nextState;
}

export function addSession(dateKey: string, courseId: string, headcount: number) {
  const state = getDemoState();
  const time = getNextAvailableTime(state.schedule, dateKey);
  const nextState: DemoState = {
    ...state,
    schedule: [
      ...state.schedule,
      {
        id: `session-${dateKey}-${time}-${Math.random().toString(36).slice(2, 7)}`,
        date: dateKey,
        time,
        courseId,
        headcount
      }
    ]
  };

  saveDemoState(nextState);
  return nextState;
}

export function reassignWorker(workerId: string) {
  const state = getDemoState();
  const todayCourseId = getPrimaryCourseForDate(state.schedule, toDateKey(new Date()));

  const nextState: DemoState = {
    ...state,
    workers: state.workers.map((worker) =>
      worker.id === workerId
        ? {
            ...worker,
            status: "not_started",
            watchedMinutes: 0,
            courseId: todayCourseId ?? worker.courseId,
            completedAt: null,
            smsSentAt: null
          }
        : worker
    )
  };

  saveDemoState(nextState);
  return nextState;
}

export function sendSmsReminder(workerId: string) {
  const state = getDemoState();
  const nextState: DemoState = {
    ...state,
    workers: state.workers.map((worker) =>
      worker.id === workerId
        ? { ...worker, smsSentAt: new Date().toISOString() }
        : worker
    )
  };

  saveDemoState(nextState);
  return nextState;
}

export function resetDemoState() {
  saveDemoState(INITIAL_STATE);
}
