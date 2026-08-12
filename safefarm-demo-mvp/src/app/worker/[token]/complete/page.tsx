"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { INITIAL_STATE, MATERIALS, Worker } from "@/lib/demo-data";
import { getDemoState } from "@/lib/demo-store";
import { downloadCertificate, drawCertificate } from "@/lib/certificate";

export default function CompletePage() {
  const params = useParams<{ token: string }>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [worker, setWorker] = useState<Worker>(INITIAL_STATE.workers[0]);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const found = getDemoState().workers.find((item) => item.token === params.token);
    if (found) setWorker(found);
  }, [params.token]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const course = MATERIALS.find((item) => item.id === worker.courseId);
    const completedAt = worker.completedAt ? new Date(worker.completedAt) : new Date();
    drawCertificate(canvas, { worker, course, completedAt });
  }, [worker]);

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadCertificate(canvas, worker);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="worker-shell complete-shell certificate-complete-shell">
      <div className="big-check">✓</div>
      <span className="eyebrow">HOÀN THÀNH</span>
      <h1>Đã hoàn thành<br />đào tạo an toàn!</h1>
      <p>
        Kết quả đã được gửi tới người quản lý.<br />
        교육 결과가 관리자에게 전송되었습니다.
      </p>

      <section className="certificate-download-card">
        <div className="certificate-card-heading">
          <span className="certificate-pdf-mark">PDF</span>
          <div>
            <strong>Giấy chứng nhận hoàn thành</strong>
            <span>안전교육 이수 확인증</span>
          </div>
          <i>발급 완료</i>
        </div>
        <div className="certificate-preview-frame">
          <canvas ref={canvasRef} aria-label="안전교육 이수 확인증 미리보기" />
        </div>
        <button type="button" className="worker-primary-button full" onClick={handleDownload} disabled={isDownloading}>
          <span className="download-icon" aria-hidden="true">↓</span>
          {isDownloading ? "Đang tạo PDF..." : "Tải giấy chứng nhận PDF"}
        </button>
        <small>Có thể lưu hoặc in giấy chứng nhận. · 저장하거나 인쇄할 수 있습니다.</small>
      </section>

      <Link className="button secondary full-width complete-home-link" href={`/worker/${params.token}`}>
        Về trang chính
      </Link>
    </main>
  );
}
