import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing-page">
      <section className="landing-card">
        <span className="eyebrow">SafeFarm Demo MVP</span>
        <h1>농촌 외국인 근로자<br />안전교육 관리 서비스</h1>
        <p>
          발표 시연을 위한 데모입니다. 관리자 대시보드와 근로자용 모바일
          교육 흐름을 바로 확인할 수 있습니다.
        </p>

        <div className="landing-actions">
          <Link className="button primary" href="/worker/demo-worker">
            근로자 화면 보기
          </Link>
          <Link className="button secondary" href="/admin">
            관리자 대시보드 보기
          </Link>
        </div>
      </section>
    </main>
  );
}
