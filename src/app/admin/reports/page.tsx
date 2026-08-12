"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DemoState,
  INITIAL_STATE,
  MATERIALS,
  SessionStatus,
  getHistoryForDate,
  getSessionStatus,
  getSessionsForDate,
  toDateKey
} from "@/lib/demo-data";
import { getDemoState } from "@/lib/demo-store";
import { exportDailyReportCsv, printReport } from "@/lib/report-export";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  scheduled: "예정",
  in_progress: "진행 중",
  completed: "완료"
};

function courseTitle(courseId: string) {
  return MATERIALS.find((material) => material.id === courseId)?.titleKr ?? courseId;
}

function courseLanguage(courseId: string) {
  return MATERIALS.find((material) => material.id === courseId)?.language ?? "-";
}

export default function ReportsPage() {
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

  const todayKey = toDateKey(new Date());
  const sessions = useMemo(
    () => getSessionsForDate(state.schedule, selectedDate),
    [state.schedule, selectedDate]
  );
  const completions = useMemo(
    () => getHistoryForDate(state.history, selectedDate),
    [state.history, selectedDate]
  );

  const selectedLabel = new Date(`${selectedDate}T00:00:00`).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  });

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="교육일지"
        title="교육일지 출력"
        description="날짜를 선택해 그날 진행된 세션과 이수자 명단을 PDF 또는 엑셀 파일로 내려받습니다."
        actions={
          <div className="no-print">
            <button type="button" className="button secondary" onClick={printReport}>
              PDF 다운로드
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => exportDailyReportCsv(state, selectedDate)}
            >
              엑셀 다운로드
            </button>
          </div>
        }
      />

      <div className="report-date-bar no-print">
        <label htmlFor="report-date">조회 날짜</label>
        <input
          id="report-date"
          type="date"
          className="search-input"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
        />
        {selectedDate !== todayKey && (
          <button type="button" className="button ghost small" onClick={() => setSelectedDate(todayKey)}>
            오늘로 이동
          </button>
        )}
      </div>

      <section className="panel report-printable">
        <div className="report-letterhead">
          <div>
            <strong>SafeFarm 안전교육 일지</strong>
            <span>{selectedLabel} · 협력 농가 4개소</span>
          </div>
          <span>
            세션 {sessions.length}건 · 이수 {completions.length}명
          </span>
        </div>

        <h3 className="report-subheading">진행 세션</h3>
        {sessions.length === 0 ? (
          <p className="empty-state">해당 날짜에 지정된 세션이 없습니다.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>시간</th>
                  <th>교육자료</th>
                  <th>언어</th>
                  <th>대상 인원</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id}>
                    <td>{session.time}</td>
                    <td>{courseTitle(session.courseId)}</td>
                    <td>{courseLanguage(session.courseId)}</td>
                    <td>{session.headcount}명</td>
                    <td>{SESSION_STATUS_LABEL[getSessionStatus(session)]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3 className="report-subheading">이수자 명단</h3>
        {completions.length === 0 ? (
          <p className="empty-state">해당 날짜에 이수를 완료한 근로자가 없습니다.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>이름</th>
                  <th>배치 농가</th>
                  <th>교육자료</th>
                  <th>완료시각</th>
                </tr>
              </thead>
              <tbody>
                {completions.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <strong>{entry.workerNameLocal}</strong>
                      <small>{entry.workerNameKr}</small>
                    </td>
                    <td>{entry.farmName}</td>
                    <td>{entry.courseTitle}</td>
                    <td>
                      {new Date(entry.completedAt).toLocaleTimeString("ko-KR", {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
