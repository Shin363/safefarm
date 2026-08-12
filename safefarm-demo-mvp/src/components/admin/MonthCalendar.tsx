"use client";

import { useMemo, useState } from "react";
import { MATERIALS, ScheduleEntry, getSessionsForDate, toDateKey } from "@/lib/demo-data";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const MAX_VISIBLE_SESSIONS = 1;

function material(courseId: string) {
  return MATERIALS.find((item) => item.id === courseId);
}

function buildMonthGrid(monthStart: Date) {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = new Date(year, month, 1).getDay();

  const cells: Array<{ dateKey: string; dayNumber: number } | null> = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ dateKey: toDateKey(new Date(year, month, day)), dayNumber: day });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: Array<typeof cells> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function MonthCalendar({
  schedule,
  selectedDate,
  onSelectDate
}: {
  schedule: ScheduleEntry[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
}) {
  const [monthStart, setMonthStart] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayKey = toDateKey(new Date());
  const weeks = useMemo(() => buildMonthGrid(monthStart), [monthStart]);
  const monthLabel = monthStart.toLocaleDateString("ko-KR", { year: "numeric", month: "long" });

  const goToMonth = (offset: number) => {
    setMonthStart((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const goToToday = () => {
    const now = new Date();
    setMonthStart(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(todayKey);
  };

  return (
    <>
      <div className="calendar-header">
        <div className="calendar-nav">
          <button type="button" className="button ghost small" onClick={() => goToMonth(-1)}>
            ← 이전 달
          </button>
          <h2>{monthLabel}</h2>
          <button type="button" className="button ghost small" onClick={() => goToMonth(1)}>
            다음 달 →
          </button>
        </div>
        <button type="button" className="button outline small" onClick={goToToday}>
          오늘로 이동
        </button>
      </div>

      <div className="calendar-weekday-row">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="calendar-grid">
        {weeks.map((week, weekIndex) => (
          <div className="calendar-week" key={weekIndex}>
            {week.map((cell, cellIndex) => {
              if (!cell) {
                return <div key={cellIndex} className="calendar-cell is-empty" />;
              }

              const sessions = getSessionsForDate(schedule, cell.dateKey);
              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDate;

              return (
                <button
                  type="button"
                  key={cellIndex}
                  className={`calendar-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectDate(cell.dateKey)}
                >
                  <span className="calendar-cell-day">
                    {cell.dayNumber}
                    {isToday && <span className="calendar-cell-today-tag">오늘</span>}
                  </span>
                  {sessions.length > 0 && (
                    <span className="calendar-cell-sessions">
                      {sessions.slice(0, MAX_VISIBLE_SESSIONS).map((session) => {
                        const course = material(session.courseId);
                        return (
                          <span className="calendar-session-chip" key={session.id}>
                            <span className={`calendar-session-dot green`} />
                            {/* {course?.shortLabel ?? course?.titleKr} */}
                          </span>
                        );
                      })}
                      {sessions.length > MAX_VISIBLE_SESSIONS && (
                        <span className="calendar-cell-more">+{sessions.length - MAX_VISIBLE_SESSIONS}건</span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
