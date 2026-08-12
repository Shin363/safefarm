"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { INITIAL_STATE, TODAY_COURSE, Worker } from "@/lib/demo-data";
import { getDemoState } from "@/lib/demo-store";

export default function WorkerHomePage() {
  const params = useParams<{ token: string }>();
  const [worker, setWorker] = useState<Worker>(INITIAL_STATE.workers[0]);

  useEffect(() => {
    const found = getDemoState().workers.find((item) => item.token === params.token);
    if (found) setWorker(found);
  }, [params.token]);

  const progress = Math.round(
    (worker.watchedMinutes / worker.requiredMinutes) * 100
  );

  return (
    <main className="worker-shell">
      <header className="worker-topbar">
        <div className="brand-mark">SF</div>
        <div>
          <strong>SafeFarm</strong>
          <span>Đào tạo an toàn</span>
        </div>
        <button type="button" className="lang-button">VI</button>
      </header>

      <section className="worker-greeting">
        <span>Xin chào 👋</span>
        <h1>{worker.nameLocal}</h1>
        <p>{worker.farmName}</p>
      </section>

      {worker.status === "completed" ? (
        <section className="completion-card">
          <div className="completion-icon">✓</div>
          <span>Đã hoàn thành</span>
          <h2>Bạn đã hoàn thành<br />video an toàn hôm nay.</h2>
          <p>교육 완료 기록이 관리자 대시보드에 반영되었습니다.</p>
        </section>
      ) : (
        <section className="today-course-card">
          <div className="today-label">VIDEO AN TOÀN HÔM NAY</div>
          <div className="course-illustration">🌾</div>
          <h2>{TODAY_COURSE.titleVi}</h2>
          <p>{TODAY_COURSE.descriptionVi}</p>
          <Link className="worker-primary-button" href={`/worker/${worker.token}/course`}>
            <span className="play-icon">▶</span>
            Xem video ngay
          </Link>
          <small>Khoảng 1 phút · 약 1분</small>
        </section>
      )}

      <section className="worker-progress-card">
        <div className="progress-heading">
          <div>
            <span>Tiến độ học kỳ này</span>
            <strong>{worker.watchedMinutes} / {worker.requiredMinutes} phút</strong>
          </div>
          <b>{progress}%</b>
        </div>
        <div className="progress-track large">
          <div style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      </section>

      <Link href="/admin" className="demo-admin-link">
        관리자 화면에서 확인하기
      </Link>
    </main>
  );
}
