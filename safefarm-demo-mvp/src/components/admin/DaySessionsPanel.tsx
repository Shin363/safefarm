"use client";

import { useState } from "react";
import { MATERIALS, ScheduleEntry, SessionStatus, getSessionStatus, getSessionsForDate, toDateKey } from "@/lib/demo-data";

const STATUS_LABEL: Record<SessionStatus, string> = {
  scheduled: "예정",
  in_progress: "진행중",
  completed: "완료"
};

function material(courseId: string) {
  return MATERIALS.find((item) => item.id === courseId);
}

export function DaySessionsPanel({
  schedule,
  selectedDate,
  onAddSession
}: {
  schedule: ScheduleEntry[];
  selectedDate: string;
  onAddSession?: (courseId: string) => void;
}) {
  const [addCourseId, setAddCourseId] = useState(MATERIALS[0].id);
  const todayKey = toDateKey(new Date());
  const sessions = getSessionsForDate(schedule, selectedDate);
  const selectedLabel = new Date(`${selectedDate}T00:00:00`).toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long"
  });

  return (
    <>
      <span className="eyebrow">{selectedDate === todayKey ? "오늘 교육" : "선택한 날짜"}</span>
      <h2>{selectedLabel}</h2>

      {sessions.length === 0 ? (
        <p className="empty-state small">아직 지정된 교육일정이 없습니다.</p>
      ) : (
        <div className="session-list">
          {sessions.map((session) => {
            const course = material(session.courseId);
            const status = getSessionStatus(session);
            return (
              <div className="session-card" key={session.id}>
                <div className="session-time">{session.time}</div>
                <div className="session-body">
                  <strong>{course?.titleKr}</strong>
                </div>
                <span className={`session-status ${status}`}>{STATUS_LABEL[status]}</span>
              </div>
            );
          })}
        </div>
      )}

      {onAddSession && (
        <div className="schedule-add-row">
          <select value={addCourseId} onChange={(event) => setAddCourseId(event.target.value)}>
            {MATERIALS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.titleKr}
              </option>
            ))}
          </select>
          <button type="button" className="button primary small" onClick={() => onAddSession(addCourseId)}>
            교육 추가
          </button>
        </div>
      )}
    </>
  );
}
