"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DemoState, INITIAL_STATE, MATERIALS, toDateKey } from "@/lib/demo-data";
import { addSession, getDemoState } from "@/lib/demo-store";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MaterialCard } from "@/components/admin/MaterialCard";

export default function MaterialsPage() {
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

  const handleAssignToday = (courseId: string) => {
    addSession(toDateKey(new Date()), courseId, state.workers.length);
    setState(getDemoState());
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="교육자료 관리"
        title="보유 중인 안전교육 자료"
        description="이미 감수를 마친 교육자료를 확인하고, 오늘 진행할 교육을 바로 지정하세요."
        actions={
          <Link href="/admin/schedule" className="button secondary">
            교육 일정 캘린더 →
          </Link>
        }
      />

      <section className="panel">
        <div className="material-grid">
          {MATERIALS.map((material) => (
            <MaterialCard key={material.id} material={material} onAssignToday={handleAssignToday} />
          ))}
        </div>
      </section>
    </div>
  );
}
