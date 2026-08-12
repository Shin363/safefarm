"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TODAY_COURSE } from "@/lib/demo-data";

export default function CoursePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const maxTimeRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Video phải được xem đến cuối.");

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && videoRef.current) {
        videoRef.current.pause();
        setMessage("Đã tạm dừng vì bạn rời khỏi màn hình.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    maxTimeRef.current = Math.max(maxTimeRef.current, video.currentTime);
    setProgress(Math.round((video.currentTime / video.duration) * 100));
  };

  const handleSeeking = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.currentTime > maxTimeRef.current + 0.5) {
      video.currentTime = maxTimeRef.current;
      setMessage("Bạn không thể tua về phía trước.");
    }
  };

  const handleEnded = () => {
    router.push(`/worker/${params.token}/quiz`);
  };

  return (
    <main className="worker-shell course-shell">
      <header className="simple-header">
        <button onClick={() => router.back()} aria-label="뒤로 가기">←</button>
        <div>
          <span>Video an toàn</span>
          <strong>1 / 3</strong>
        </div>
      </header>

      <section className="course-copy">
        <span className="eyebrow">AN TOÀN MÁY CẮT CỎ</span>
        <h1>{TODAY_COURSE.titleVi}</h1>
        <p>Không thể tua nhanh. Video sẽ tạm dừng khi rời khỏi màn hình.</p>
      </section>

      <div className="video-frame">
        <video
          ref={videoRef}
          src={TODAY_COURSE.videoUrl}
          controls
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onSeeking={handleSeeking}
          onEnded={handleEnded}
        />
      </div>

      <section className="course-progress">
        <div className="progress-track large">
          <div style={{ width: `${progress}%` }} />
        </div>
        <strong>{progress}%</strong>
      </section>

      <div className="notice-box">ℹ️ {message}</div>
    </main>
  );
}
