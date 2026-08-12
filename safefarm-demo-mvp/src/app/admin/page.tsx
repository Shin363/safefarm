"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DemoState,
  INITIAL_STATE,
  MATERIALS,
  WorkerStatus,
  getSessionsForDate,
  toDateKey
} from "@/lib/demo-data";
import { getDemoState, sendSmsReminder } from "@/lib/demo-store";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { MonthCalendar } from "@/components/admin/MonthCalendar";
import { DaySessionsPanel } from "@/components/admin/DaySessionsPanel";

const STATUS_ORDER: Record<WorkerStatus, number> = {
  not_started: 0,
  in_progress: 1,
  completed: 2
};

const COMPLIANCE_ROWS = [
  {
    name: "정기 안전보건교육",
    target: "현장 근로자",
    cycle: "매분기",
    hours: "6시간 이상",
    rate: 92,
    status: "정상"
  },
  {
    name: "채용 시 안전교육",
    target: "신규 채용자",
    cycle: "배치 전",
    hours: "8시간 이상",
    rate: 100,
    status: "완료"
  },
  {
    name: "작업내용 변경 교육",
    target: "작업 변경자",
    cycle: "변경 시",
    hours: "2시간 이상",
    rate: 75,
    status: "점검 필요"
  },
  {
    name: "특별 안전보건교육",
    target: "유해·위험 작업자",
    cycle: "작업 투입 전",
    hours: "16시간 이상",
    rate: 83,
    status: "진행 중"
  }
];

function courseTitle(courseId: string) {
  return MATERIALS.find((material) => material.id === courseId)?.titleKr ?? courseId;
}

function DashboardIcon({ name }: { name: "users" | "check" | "clock" | "calendar" }) {
  const paths = {
    users: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87m-2-11.96a4 4 0 0 1 0 7.75" />,
    check: <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" />,
    clock: <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14v4l3 2" />,
    calendar: <path d="M3 9h18M7 3v4m10-4v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </g>
    </svg>
  );
}

export default function AdminDashboard() {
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

  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const todaySessions = useMemo(
    () => getSessionsForDate(state.schedule, todayKey),
    [state.schedule, todayKey]
  );
  const summary = useMemo(() => {
    const completed = state.workers.filter((worker) => worker.status === "completed").length;
    const inProgress = state.workers.filter((worker) => worker.status === "in_progress").length;
    const notStarted = state.workers.filter((worker) => worker.status === "not_started").length;
    return { total: state.workers.length, completed, inProgress, notStarted };
  }, [state.workers]);
  const completionRate = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0;
  const farmCount = useMemo(() => new Set(state.workers.map((worker) => worker.farmName)).size, [state.workers]);
  const incompleteWorkers = useMemo(
    () =>
      state.workers
        .filter((worker) => worker.status !== "completed")
        .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    [state.workers]
  );

  const handleSendSms = (workerId: string) => {
    sendSmsReminder(workerId);
    setState(getDemoState());
  };

  const todayLabel = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  });

  return (
    <div className="admin-page enterprise-dashboard">
      <header className="enterprise-topbar">
        <div>
          <div className="enterprise-breadcrumb">안전교육 관리 <span>/</span> 통합 대시보드</div>
          <h1>안전교육 통합 운영 대시보드</h1>
          <p>{todayLabel} · 농업 사업장 계절근로자 안전관리 현황</p>
        </div>
        <div className="enterprise-header-actions">
          <span className="system-live"><i /> 시스템 정상 운영</span>
          <Link href="/admin/reports" className="button ghost compact">보고서 출력</Link>
          <Link href="/worker/demo-worker" className="button primary compact">근로자 화면</Link>
        </div>
      </header>

      <section className="enterprise-kpi-grid" aria-label="핵심 운영 지표">
        <article className="enterprise-kpi-card blue">
          <div className="enterprise-kpi-icon"><DashboardIcon name="calendar" /></div>
          <div><span>오늘 교육 세션</span><strong>{todaySessions.length}<small>건</small></strong><p>총 {todaySessions.reduce((sum, session) => sum + session.headcount, 0)}명 배정</p></div>
        </article>
        <article className="enterprise-kpi-card slate">
          <div className="enterprise-kpi-icon"><DashboardIcon name="users" /></div>
          <div><span>관리 대상 근로자</span><strong>{summary.total}<small>명</small></strong><p>{farmCount}개 농가 배치</p></div>
        </article>
        <article className="enterprise-kpi-card green">
          <div className="enterprise-kpi-icon"><DashboardIcon name="check" /></div>
          <div><span>교육 이수 완료</span><strong>{summary.completed}<small>명</small></strong><p>전체 이수율 {completionRate}%</p></div>
        </article>
        <article className="enterprise-kpi-card amber">
          <div className="enterprise-kpi-icon"><DashboardIcon name="clock" /></div>
          <div><span>확인 필요 인원</span><strong>{summary.inProgress + summary.notStarted}<small>명</small></strong><p>미시작 {summary.notStarted} · 진행 중 {summary.inProgress}</p></div>
        </article>
      </section>

      <div className="enterprise-overview-grid">
        <section className="enterprise-panel completion-overview">
          <div className="enterprise-panel-heading">
            <div><span className="panel-kicker">금일 운영 현황</span><h2>근로자 교육 이수 현황</h2></div>
            <span className="data-updated">마지막 동기화 22:16</span>
          </div>
          <div className="completion-overview-body">
            <div className="completion-donut" style={{ "--rate": `${completionRate * 3.6}deg` } as React.CSSProperties}>
              <div><strong>{completionRate}%</strong><span>전체 이수율</span></div>
            </div>
            <div className="completion-breakdown">
              <div className="completion-bar-heading"><span>전체 진행률</span><strong>{summary.completed} / {summary.total}명</strong></div>
              <div className="enterprise-progress"><i style={{ width: `${completionRate}%` }} /></div>
              <div className="status-summary-grid">
                <div><i className="green" /><span>이수 완료</span><strong>{summary.completed}</strong><small>{completionRate}%</small></div>
                <div><i className="amber" /><span>진행 중</span><strong>{summary.inProgress}</strong><small>{summary.total ? Math.round((summary.inProgress / summary.total) * 100) : 0}%</small></div>
                <div><i className="red" /><span>미시작</span><strong>{summary.notStarted}</strong><small>{summary.total ? Math.round((summary.notStarted / summary.total) * 100) : 0}%</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="enterprise-panel alert-panel">
          <div className="enterprise-panel-heading">
            <div><span className="panel-kicker">업무 알림</span><h2>담당자 확인 사항</h2></div>
            <span className="notification-count">3</span>
          </div>
          <ul className="enterprise-alert-list">
            <li className="urgent"><span>미이수</span><div><strong>교육 미시작 근로자 {summary.notStarted}명</strong><p>오늘 18:00까지 안내가 필요합니다.</p></div></li>
            <li className="warning"><span>감수</span><div><strong>교육자료 감수 대기 1건</strong><p>온열질환 예방 콘텐츠를 확인하세요.</p></div></li>
            <li className="info"><span>일정</span><div><strong>내일 교육 일정 1건</strong><p>관리기 안전교육 · 10명 배정</p></div></li>
          </ul>
          <Link href="/admin/workers" className="panel-footer-link">전체 알림 및 조치 내역 보기 <span>→</span></Link>
        </section>
      </div>

      <div className="enterprise-work-grid">
        <section className="enterprise-panel worker-action-panel">
          <div className="enterprise-panel-heading">
            <div><span className="panel-kicker">우선 조치 대상</span><h2>미이수 · 진행 중 근로자</h2></div>
            <Link href="/admin/workers">전체 근로자 보기 →</Link>
          </div>
          {incompleteWorkers.length === 0 ? (
            <p className="empty-state">모든 근로자가 교육을 완료했습니다.</p>
          ) : (
            <div className="enterprise-table-wrap">
              <table className="enterprise-table">
                <thead><tr><th>근로자</th><th>배치 농가</th><th>교육 과정</th><th>진행률</th><th>상태</th><th>조치</th></tr></thead>
                <tbody>
                  {incompleteWorkers.slice(0, 5).map((worker) => {
                    const rate = Math.round((worker.watchedMinutes / worker.requiredMinutes) * 100);
                    return (
                      <tr key={worker.id}>
                        <td><strong>{worker.nameLocal}</strong><small>{worker.nameKr} · {worker.language}</small></td>
                        <td>{worker.farmName}</td>
                        <td>{courseTitle(worker.courseId)}</td>
                        <td><div className="table-progress"><i style={{ width: `${rate}%` }} /></div><small>{rate}%</small></td>
                        <td><StatusBadge status={worker.status} /></td>
                        <td><button type="button" className="table-action-button" onClick={() => handleSendSms(worker.id)}>{worker.smsSentAt ? "발송 완료" : "SMS 안내"}</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="enterprise-panel today-session-panel">
          <div className="enterprise-panel-heading">
            <div><span className="panel-kicker">TODAY</span><h2>오늘 교육 일정</h2></div>
            <Link href="/admin/schedule">일정 관리 →</Link>
          </div>
          <div className="timeline-list">
            {todaySessions.map((session, index) => (
              <div className="timeline-item" key={session.id}>
                <div className="timeline-time">{session.time}<i /></div>
                <div><span>{index === 0 ? "오전 교육" : "오후 교육"}</span><strong>{courseTitle(session.courseId)}</strong><p>교육장 A · 대상 {session.headcount}명</p></div>
              </div>
            ))}
          </div>
          <Link href="/admin/schedule" className="schedule-add-button">+ 신규 교육 일정 등록</Link>
        </section>
      </div>

      <section className="enterprise-panel compliance-panel">
        <div className="enterprise-panel-heading">
          <div><span className="panel-kicker">법정교육 준수 관리</span><h2>법정 안전교육 이행 현황</h2></div>
          <div className="compliance-legend"><span><i className="ok" /> 정상</span><span><i className="warn" /> 점검 필요</span></div>
        </div>
        <div className="enterprise-table-wrap">
          <table className="enterprise-table compliance-table">
            <thead><tr><th>교육 구분</th><th>교육 대상</th><th>교육 주기</th><th>법정 교육시간</th><th>이수율</th><th>관리 상태</th></tr></thead>
            <tbody>
              {COMPLIANCE_ROWS.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td><td>{row.target}</td><td>{row.cycle}</td><td>{row.hours}</td>
                  <td><div className="compliance-rate"><div><i style={{ width: `${row.rate}%` }} /></div><strong>{row.rate}%</strong></div></td>
                  <td><span className={`compliance-status ${row.status === "점검 필요" ? "danger" : row.status === "진행 중" ? "progress" : "success"}`}>{row.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="compliance-note"><strong>관리 기준 안내</strong><span>산업안전보건법 기준에 따라 교육 대상과 주기를 관리합니다. 교육시간과 대상은 사업장 여건에 따라 달라질 수 있습니다.</span><Link href="/admin/reports">이수 증빙 관리 →</Link></div>
      </section>

      <section className="enterprise-calendar-section">
        <div className="enterprise-section-heading">
          <div><span className="panel-kicker">월간 운영 계획</span><h2>교육 일정 캘린더</h2></div>
          <Link href="/admin/schedule">전체 일정 관리 →</Link>
        </div>
        <div className="schedule-layout">
          <section className="enterprise-panel calendar-panel"><MonthCalendar schedule={state.schedule} selectedDate={selectedDate} onSelectDate={setSelectedDate} /></section>
          <section className="enterprise-panel schedule-assign-panel"><DaySessionsPanel schedule={state.schedule} selectedDate={selectedDate} /></section>
        </div>
      </section>
    </div>
  );
}
