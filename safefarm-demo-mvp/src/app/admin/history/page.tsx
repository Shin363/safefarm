"use client";

import { useEffect, useState } from "react";
import { DemoState, INITIAL_STATE } from "@/lib/demo-data";
import { getDemoState } from "@/lib/demo-store";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default function HistoryPage() {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);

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

  const entries = [...state.history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="교육 이력"
        title="전체 교육 완료 기록"
        description="근로자가 이수를 완료한 모든 교육 기록입니다."
      />

      <section className="panel">
        {entries.length === 0 ? (
          <p className="empty-state">아직 완료된 교육 이력이 없습니다.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>근로자</th>
                  <th>배치 농가</th>
                  <th>교육자료</th>
                  <th>완료일시</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <strong>{entry.workerNameLocal}</strong>
                      <small>{entry.workerNameKr}</small>
                    </td>
                    <td>{entry.farmName}</td>
                    <td>{entry.courseTitle}</td>
                    <td>
                      {new Date(entry.completedAt).toLocaleString("ko-KR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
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
