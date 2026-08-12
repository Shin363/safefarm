import { WorkerStatus } from "@/lib/demo-data";

const STATUS_LABEL: Record<WorkerStatus, string> = {
  completed: "완료",
  in_progress: "진행 중",
  not_started: "미시작"
};

export function StatusBadge({ status }: { status: WorkerStatus }) {
  return <span className={`status-badge ${status}`}>{STATUS_LABEL[status]}</span>;
}
