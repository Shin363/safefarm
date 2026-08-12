import { DemoState, MATERIALS, SessionStatus, getHistoryForDate, getSessionStatus, getSessionsForDate } from "./demo-data";

const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  scheduled: "예정",
  in_progress: "진행 중",
  completed: "완료"
};

function courseTitle(courseId: string) {
  return MATERIALS.find((material) => material.id === courseId)?.titleKr ?? courseId;
}

function toCsvRow(cells: string[]) {
  return cells.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",");
}

export function exportDailyReportCsv(state: DemoState, dateKey: string) {
  const sessions = getSessionsForDate(state.schedule, dateKey);
  const completions = getHistoryForDate(state.history, dateKey);

  const rows: string[] = [];
  rows.push(toCsvRow([`SafeFarm 안전교육 일지 · ${dateKey}`]));
  rows.push("");
  rows.push(toCsvRow(["진행 세션"]));
  rows.push(toCsvRow(["시간", "교육자료", "언어", "대상 인원", "상태"]));
  sessions.forEach((session) => {
    rows.push(
      toCsvRow([
        session.time,
        courseTitle(session.courseId),
        MATERIALS.find((material) => material.id === session.courseId)?.language ?? "",
        String(session.headcount),
        SESSION_STATUS_LABEL[getSessionStatus(session)]
      ])
    );
  });
  if (sessions.length === 0) rows.push(toCsvRow(["해당 날짜에 지정된 세션이 없습니다."]));

  rows.push("");
  rows.push(toCsvRow(["이수자 명단"]));
  rows.push(toCsvRow(["이름(현지어)", "이름(한글)", "배치 농가", "교육자료", "완료시각"]));
  completions.forEach((entry) => {
    rows.push(
      toCsvRow([
        entry.workerNameLocal,
        entry.workerNameKr,
        entry.farmName,
        entry.courseTitle,
        new Date(entry.completedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      ])
    );
  });
  if (completions.length === 0) rows.push(toCsvRow(["해당 날짜에 이수를 완료한 근로자가 없습니다."]));

  const csv = rows.join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `SafeFarm_교육일지_${dateKey}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function printReport() {
  window.print();
}
