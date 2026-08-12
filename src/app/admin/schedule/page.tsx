"use client";

import { useEffect, useState } from "react";
import { DemoState, INITIAL_STATE, toDateKey } from "@/lib/demo-data";
import { addSession, getDemoState } from "@/lib/demo-store";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MonthCalendar } from "@/components/admin/MonthCalendar";
import { DaySessionsPanel } from "@/components/admin/DaySessionsPanel";

export default function SchedulePage() {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    const refresh = () => setState(getDemoState());
    refresh();

    window.addEventListener("storage", refresh);
    window.addEventListener("safefarm-state-updated", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("safefarm-state-updated", refresh);
    };
  }, []);

  const handleAddSession = (courseId: string) => {
    addSession(selectedDate, courseId, state.workers.length);
    setState(getDemoState());
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="교육 일정"
        title="교육 일정 캘린더"
        description="날짜별로 진행할 안전교육을 시간대별 세션으로 지정해두면 대시보드에 자동으로 반영됩니다."
      />

      <div className="schedule-layout">
        <section className="panel">
          <MonthCalendar schedule={state.schedule} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </section>

        <section className="panel schedule-assign-panel">
          <DaySessionsPanel
            schedule={state.schedule}
            selectedDate={selectedDate}
            onAddSession={handleAddSession}
          />
        </section>
      </div>
    </div>
  );
}
