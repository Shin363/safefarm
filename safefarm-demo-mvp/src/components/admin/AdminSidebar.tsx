"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLinkIcon, LogoutIcon } from "./icons";

const NAV_ITEMS = [
  { href: "/admin", label: "통합 대시보드", icon: "dashboard", section: "운영 관리" },
  { href: "/admin/workers", label: "근로자 관리", icon: "users", section: "운영 관리" },
  { href: "/admin/schedule", label: "교육 일정", icon: "calendar", section: "교육 관리" },
  { href: "/admin/materials", label: "교육자료 관리", icon: "book", section: "교육 관리" },
  { href: "/admin/history", label: "교육 이력", icon: "history", section: "증빙 · 보고" },
  { href: "/admin/reports", label: "교육일지", icon: "report", section: "증빙 · 보고" }
];

function SidebarIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" /><path d="M8 7h8M8 11h6" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
    report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>
  };
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    if (!window.confirm("로그아웃 하시겠습니까?")) return;
    router.push("/");
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div><strong>SAFE FARM</strong><span>통합 안전교육 운영시스템</span></div>
      </div>

      <nav className="admin-nav">
        {NAV_ITEMS.map((item, index) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          const showSection = index === 0 || NAV_ITEMS[index - 1].section !== item.section;

          return (
            <div key={item.href} className="admin-nav-group-item">
              {showSection && <span className="admin-nav-label-eyebrow">{item.section}</span>}
              <Link href={item.href} className={`admin-nav-item ${active ? "active" : ""}`}>
                <span className="admin-nav-icon"><SidebarIcon name={item.icon} /></span>
                <span>{item.label}</span>
                {active && <i className="active-nav-dot" />}
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <Link href="/worker/demo-worker" className="admin-sidebar-footer-link">
          근로자 화면 미리보기
          <ExternalLinkIcon />
        </Link>

        <div className="admin-account">
          <span className="account-label">접속 계정</span>
          <div className="admin-account-person">
            <span className="admin-account-avatar">관</span>
            <div className="admin-account-info">
              <strong>안전관리 담당자</strong>
              <span>안전보건관리 담당자</span>
            </div>
          </div>
          <button type="button" className="admin-logout-button" onClick={handleLogout}>
            <LogoutIcon />
            로그아웃
          </button>
        </div>
      </div>
    </aside>
  );
}
