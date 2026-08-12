"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { completeWorker } from "@/lib/demo-store";

export default function SignPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      const ctx = canvas.getContext("2d");
      ctx?.scale(ratio, ratio);
      if (ctx) {
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
      }
    };

    resize();
  }, []);

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    const point = getPoint(event);
    const ctx = event.currentTarget.getContext("2d");
    ctx?.beginPath();
    ctx?.moveTo(point.x, point.y);
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const point = getPoint(event);
    const ctx = event.currentTarget.getContext("2d");
    ctx?.lineTo(point.x, point.y);
    ctx?.stroke();
    setHasSignature(true);
  };

  const end = () => {
    drawingRef.current = false;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const complete = () => {
    completeWorker(params.token);
    router.push(`/worker/${params.token}/complete`);
  };

  return (
    <main className="worker-shell sign-shell">
      <header className="step-header">
        <span>Chữ ký xác nhận</span>
        <strong>3 / 3</strong>
      </header>

      <section className="quiz-copy">
        <span className="eyebrow">XÁC NHẬN HOÀN THÀNH</span>
        <h1>Hãy ký tên bằng ngón tay.</h1>
        <p>교육을 완료했다는 확인 서명을 해주세요.</p>
      </section>

      <div className="signature-box">
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
        {!hasSignature && <span>Ký tên tại đây</span>}
      </div>

      <button type="button" className="clear-button" onClick={clear}>
        Xóa chữ ký
      </button>

      <button
        type="button"
        className="worker-primary-button full"
        onClick={complete}
        disabled={!hasSignature}
      >
        Hoàn thành đào tạo
      </button>
    </main>
  );
}
