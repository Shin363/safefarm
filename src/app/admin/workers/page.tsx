"use client";

import { useEffect, useMemo, useState } from "react";
import { DemoState, INITIAL_STATE, MATERIALS, WorkerStatus } from "@/lib/demo-data";
import { getDemoState, reassignWorker, sendSmsReminder } from "@/lib/demo-store";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";

const FILTERS: { value: WorkerStatus | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "not_started", label: "미시작" },
  { value: "in_progress", label: "진행 중" },
  { value: "completed", label: "완료" }
];

function courseTitle(courseId: string) {
  return MATERIALS.find((material) => material.id === courseId)?.titleKr ?? courseId;
}

export default function WorkersPage() {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [filter, setFilter] = useState<WorkerStatus | "all">("all");
  const [query, setQuery] = useState("");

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

  const workers = useMemo(() => {
    return state.workers.filter((worker) => {
      const matchesFilter = filter === "all" || worker.status === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        worker.nameLocal.toLowerCase().includes(q) ||
        worker.nameKr.toLowerCase().includes(q) ||
        worker.farmName.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [state, filter, query]);

  const handleSendSms = (workerId: string) => {
    sendSmsReminder(workerId);
    setState(getDemoState());
  };

  const handleReassign = (workerId: string, name: string) => {
    if (
      !window.confirm(
        `${name} 근로자의 교육을 다시 지정할까요?\n진행 중인 이수 기록이 초기화됩니다.`
      )
    ) {
      return;
    }
    reassignWorker(workerId);
    setState(getDemoState());
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="근로자 관리"
        title="전체 근로자 현황"
        description="근로자별 배정 교육과 이수 진행률을 확인하고, 미이수자에게 안내를 보낼 수 있습니다."
      />

      <section className="panel">
        <div className="filter-bar">
          <div className="filter-chips">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`filter-chip ${filter === item.value ? "active" : ""}`}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="이름 또는 농가로 검색"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="search-input"
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>이름</th>
                <th>배치 농가</th>
                <th>여권번호</th>
                {/* <th>배정 교육자료</th> */}
                <th>달성률</th>
                <th>상태</th>
                <th>조치</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((worker) => {
                const rate = Math.round((worker.watchedMinutes / worker.requiredMinutes) * 100);
                return (
                  <tr key={worker.id}>
                    <td>
                      <strong>{worker.nameLocal}</strong>
                      <small>{worker.nameKr}</small>
                    </td>
                    <td>{worker.farmName}</td>
                    <td>****{worker.passportLast4}</td>
                    {/* <td>{courseTitle(worker.courseId)}</td> */}
                    <td className="rate-cell">
                      <div className="progress-track">
                        <div style={{ width: `${Math.min(rate, 100)}%` }} />
                      </div>
                      <span>{rate}%</span>
                    </td>
                    <td>
                      <StatusBadge status={worker.status} />
                    </td>
                    <td>
                      {worker.status !== "completed" ? (
                        <div className="row-actions">
                          <button
                            type="button"
                            className="button outline small"
                            onClick={() => handleSendSms(worker.id)}
                          >
                            SMS 발송
                          </button>
                          <button
                            type="button"
                            className="button ghost small"
                            onClick={() => handleReassign(worker.id, worker.nameLocal)}
                          >
                            다시 교육 지정
                          </button>
                        </div>
                      ) : (
                        <span className="hint-text">
                          {worker.completedAt &&
                            new Date(worker.completedAt).toLocaleDateString("ko-KR", {
                              month: "short",
                              day: "numeric"
                            })}{" "}
                          완료
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {workers.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-state">
                    조건에 맞는 근로자가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
