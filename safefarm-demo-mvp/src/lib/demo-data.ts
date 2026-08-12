export type WorkerStatus = "not_started" | "in_progress" | "completed";

export type Worker = {
  id: string;
  token: string;
  nameLocal: string;
  nameKr: string;
  farmName: string;
  passportLast4: string;
  language: string;
  watchedMinutes: number;
  requiredMinutes: number;
  status: WorkerStatus;
  courseId: string;
  completedAt: string | null;
  smsSentAt: string | null;
};

export type CategoryColor = "green" | "orange" | "red";

export type CourseMaterial = {
  id: string;
  code: string;
  category: string;
  categoryColor: CategoryColor;
  shortLabel: string;
  titleKr: string;
  language: string;
  durationLabel: string;
  reviewStatus: "감수 완료" | "감수 중";
  descriptionKr: string;
  videoUrl: string;
};

export type HistoryEntry = {
  id: string;
  workerNameLocal: string;
  workerNameKr: string;
  farmName: string;
  courseTitle: string;
  completedAt: string;
};

// A single scheduled training block: one course, on one date, at one time.
// A day can hold several sessions (e.g. a morning and an afternoon course).
export type ScheduleEntry = {
  id: string;
  date: string;
  time: string;
  courseId: string;
  headcount: number;
};

export type SessionStatus = "scheduled" | "in_progress" | "completed";

export type DemoState = {
  schedule: ScheduleEntry[];
  workers: Worker[];
  history: HistoryEntry[];
};

const DEMO_VIDEO_URL =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const BRUSH_CUTTER_VIDEO_URL = "/videos/brush-cutter-safety-vi.mp4";

// Local calendar-day key (not UTC) so schedule dates match the admin's own calendar.
export function toDateKey(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}

export function getSessionsForDate(schedule: ScheduleEntry[], dateKey: string): ScheduleEntry[] {
  return schedule
    .filter((entry) => entry.date === dateKey)
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function getPrimaryCourseForDate(schedule: ScheduleEntry[], dateKey: string): string | null {
  return getSessionsForDate(schedule, dateKey)[0]?.courseId ?? null;
}

export function getHistoryForDate(history: HistoryEntry[], dateKey: string): HistoryEntry[] {
  return history
    .filter((entry) => toDateKey(new Date(entry.completedAt)) === dateKey)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt));
}

// A training session is treated as a one-hour block starting at its scheduled time.
const SESSION_BLOCK_MS = 60 * 60 * 1000;

export function getSessionStatus(session: ScheduleEntry, now: Date = new Date()): SessionStatus {
  const start = new Date(`${session.date}T${session.time}:00`);
  const end = new Date(start.getTime() + SESSION_BLOCK_MS);
  if (now < start) return "scheduled";
  if (now <= end) return "in_progress";
  return "completed";
}

const BOOKED_HOURS = [9, 10, 11, 13, 14, 15, 16, 17];

export function getNextAvailableTime(schedule: ScheduleEntry[], dateKey: string): string {
  const taken = new Set(getSessionsForDate(schedule, dateKey).map((entry) => entry.time));
  const free = BOOKED_HOURS.map((hour) => `${String(hour).padStart(2, "0")}:00`).find(
    (time) => !taken.has(time)
  );
  return free ?? "18:00";
}

const daysAgo = (days: number, hour = 9) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const dateKeyOffset = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toDateKey(date);
};

export const MATERIALS: CourseMaterial[] = [
  {
    id: "brush-cutter",
    code: "SF-01",
    category: "농기계 안전",
    categoryColor: "green",
    shortLabel: "예초기",
    titleKr: "예초기 안전교육",
    language: "베트남어",
    durationLabel: "1분",
    reviewStatus: "감수 완료",
    descriptionKr: "예초기 작업 전 반드시 확인해야 하는 기본 안전수칙",
    videoUrl: BRUSH_CUTTER_VIDEO_URL
  },
  {
    id: "cultivator",
    code: "SF-02",
    category: "농기계 안전",
    categoryColor: "green",
    shortLabel: "관리기",
    titleKr: "관리기 안전교육",
    language: "베트남어",
    durationLabel: "1분",
    reviewStatus: "감수 완료",
    descriptionKr: "관리기 시동, 이동, 작업 시 발생할 수 있는 사고 예방수칙",
    videoUrl: DEMO_VIDEO_URL
  },
  {
    id: "pesticide",
    code: "SF-03",
    category: "화학물질 안전",
    categoryColor: "orange",
    shortLabel: "농약",
    titleKr: "농약 안전 취급",
    language: "베트남어",
    durationLabel: "2분",
    reviewStatus: "감수 완료",
    descriptionKr: "농약 보관, 희석, 살포 시 보호구 착용과 취급 요령",
    videoUrl: DEMO_VIDEO_URL
  },
  {
    id: "heat-illness",
    code: "SF-04",
    category: "보건 안전",
    categoryColor: "red",
    shortLabel: "온열질환",
    titleKr: "온열질환 예방",
    language: "베트남어",
    durationLabel: "1분",
    reviewStatus: "감수 중",
    descriptionKr: "폭염 시기 작업 중 온열질환 예방과 응급 대처 방법",
    videoUrl: DEMO_VIDEO_URL
  }
];

export const INITIAL_STATE: DemoState = {
  schedule: [
    { id: "session-1", date: dateKeyOffset(-3), time: "20:00", courseId: "heat-illness", headcount: 8 },
    { id: "session-2", date: dateKeyOffset(-2), time: "20:00", courseId: "heat-illness", headcount: 9 },
    { id: "session-3", date: dateKeyOffset(-1), time: "20:00", courseId: "cultivator", headcount: 10 },
    { id: "session-4", date: dateKeyOffset(0), time: "09:00", courseId: "brush-cutter", headcount: 12 },
    { id: "session-5", date: dateKeyOffset(0), time: "20:00", courseId: "cultivator", headcount: 5 },
    { id: "session-6", date: dateKeyOffset(1), time: "20:00", courseId: "cultivator", headcount: 10 },
    { id: "session-7", date: dateKeyOffset(2), time: "21:00", courseId: "pesticide", headcount: 6 },
    { id: "session-8", date: dateKeyOffset(3), time: "20:00", courseId: "heat-illness", headcount: 9 },
    { id: "session-9", date: dateKeyOffset(4), time: "20:00", courseId: "brush-cutter", headcount: 12 },
    { id: "session-10", date: dateKeyOffset(5), time: "20:00", courseId: "cultivator", headcount: 10 }
  ],
  workers: [
    {
      id: "worker-1",
      token: "demo-worker",
      nameLocal: "Nguyễn Văn An",
      nameKr: "응우옌 반 안",
      farmName: "배 재배 농가 A",
      passportLast4: "4821",
      language: "베트남어",
      watchedMinutes: 24,
      requiredMinutes: 60,
      status: "in_progress",
      courseId: "brush-cutter",
      completedAt: null,
      smsSentAt: null
    },
    {
      id: "worker-2",
      token: "worker-2",
      nameLocal: "Trần Minh Đức",
      nameKr: "쩐 민 득",
      farmName: "고구마 재배 농가 A",
      passportLast4: "1137",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 8),
      smsSentAt: null
    },
    {
      id: "worker-3",
      token: "worker-3",
      nameLocal: "Lê Thị Mai",
      nameKr: "레 티 마이",
      farmName: "배추 재배 농가 A",
      passportLast4: "9280",
      language: "베트남어",
      watchedMinutes: 0,
      requiredMinutes: 60,
      status: "not_started",
      courseId: "brush-cutter",
      completedAt: null,
      smsSentAt: null
    },
    {
      id: "worker-4",
      token: "worker-4",
      nameLocal: "Phạm Quốc Bảo",
      nameKr: "팜 꾸옥 바오",
      farmName: "마늘 재배 농가 A",
      passportLast4: "3054",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 17),
      smsSentAt: null
    },
    {
      id: "worker-5",
      token: "worker-5",
      nameLocal: "Hoàng Văn Long",
      nameKr: "호앙 반 롱",
      farmName: "감자 재배 농가 A",
      passportLast4: "5521",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 9),
      smsSentAt: null
    },
    {
      id: "worker-6",
      token: "worker-6",
      nameLocal: "Đỗ Thị Hương",
      nameKr: "도 티 흐엉",
      farmName: "대파 재배 농가 A",
      passportLast4: "5522",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 10),
      smsSentAt: null
    },
    {
      id: "worker-7",
      token: "worker-7",
      nameLocal: "Lý Thị Ngọc",
      nameKr: "리 티 응옥",
      farmName: "참깨 재배 농가 A",
      passportLast4: "5523",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 11),
      smsSentAt: null
    },
    {
      id: "worker-8",
      token: "worker-8",
      nameLocal: "Vũ Văn Tùng",
      nameKr: "부 반 뚱",
      farmName: "고추 재배 농가 A",
      passportLast4: "5524",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "cultivator",
      completedAt: daysAgo(0, 12),
      smsSentAt: null
    },
    {
      id: "worker-9",
      token: "worker-9",
      nameLocal: "Bùi Thị Lan",
      nameKr: "부이 티 란",
      farmName: "수박 재배 농가 A",
      passportLast4: "5525",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "cultivator",
      completedAt: daysAgo(0, 13),
      smsSentAt: null
    },
    {
      id: "worker-10",
      token: "worker-10",
      nameLocal: "Ngô Văn Hải",
      nameKr: "응오 반 하이",
      farmName: "참다래 재배 농가 A",
      passportLast4: "5526",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "heat-illness",
      completedAt: daysAgo(0, 14),
      smsSentAt: null
    },
    {
      id: "worker-11",
      token: "worker-11",
      nameLocal: "Đặng Thị Thu",
      nameKr: "당 티 투",
      farmName: "오이 재배 농가 A",
      passportLast4: "5527",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "heat-illness",
      completedAt: daysAgo(0, 15),
      smsSentAt: null
    },
    {
      id: "worker-12",
      token: "worker-12",
      nameLocal: "Dương Văn Phúc",
      nameKr: "즈엉 반 푹",
      farmName: "콩 재배 농가 A",
      passportLast4: "5528",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "pesticide",
      completedAt: daysAgo(0, 16),
      smsSentAt: null
    },
    {
      id: "worker-13",
      token: "worker-13",
      nameLocal: "Phan Văn Kiên",
      nameKr: "판 반 끼엔",
      farmName: "배추 재배 농가 B",
      passportLast4: "5529",
      language: "베트남어",
      watchedMinutes: 35,
      requiredMinutes: 60,
      status: "in_progress",
      courseId: "brush-cutter",
      completedAt: null,
      smsSentAt: null
    },
    {
      id: "worker-14",
      token: "worker-14",
      nameLocal: "Vương Thị Hoa",
      nameKr: "브엉 티 화",
      farmName: "고구마 재배 농가 B",
      passportLast4: "5530",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 18),
      smsSentAt: null
    },
    {
      id: "worker-15",
      token: "worker-15",
      nameLocal: "Trịnh Văn Sơn",
      nameKr: "찐 반 선",
      farmName: "마늘 재배 농가 C",
      passportLast4: "5531",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "cultivator",
      completedAt: daysAgo(0, 19),
      smsSentAt: null
    },
    {
      id: "worker-16",
      token: "worker-16",
      nameLocal: "Đinh Thị Nga",
      nameKr: "딘 티 응아",
      farmName: "대파 재배 농가 B",
      passportLast4: "5532",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "cultivator",
      completedAt: daysAgo(0, 20),
      smsSentAt: null
    },
    {
      id: "worker-17",
      token: "worker-17",
      nameLocal: "Mai Văn Đạt",
      nameKr: "마이 반 닷",
      farmName: "유자 재배 농가 A",
      passportLast4: "5533",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 21),
      smsSentAt: null
    },
    {
      id: "worker-18",
      token: "worker-18",
      nameLocal: "Chu Thị Yến",
      nameKr: "쭈 티 옌",
      farmName: "배 재배 농가 B",
      passportLast4: "5534",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 22),
      smsSentAt: null
    },
    {
      id: "worker-19",
      token: "worker-19",
      nameLocal: "Hồ Văn Khánh",
      nameKr: "호 반 카인",
      farmName: "마늘 재배 농가 B",
      passportLast4: "5535",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "cultivator",
      completedAt: daysAgo(0, 23),
      smsSentAt: null
    },
    {
      id: "worker-20",
      token: "worker-20",
      nameLocal: "Tô Thị Diệp",
      nameKr: "또 티 지엡",
      farmName: "대파 재배 농가 C",
      passportLast4: "5536",
      language: "베트남어",
      watchedMinutes: 60,
      requiredMinutes: 60,
      status: "completed",
      courseId: "brush-cutter",
      completedAt: daysAgo(0, 7),
      smsSentAt: null
    }
  ],
  history: [
    {
      id: "history-1",
      workerNameLocal: "Lý Thị Ngọc",
      workerNameKr: "리 티 응옥",
      farmName: "참깨 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 11)
    },
    {
      id: "history-2",
      workerNameLocal: "Đỗ Thị Hương",
      workerNameKr: "도 티 흐엉",
      farmName: "대파 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 10)
    },
    {
      id: "history-3",
      workerNameLocal: "Hoàng Văn Long",
      workerNameKr: "호앙 반 롱",
      farmName: "감자 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 9)
    },
    {
      id: "history-4",
      workerNameLocal: "Trần Minh Đức",
      workerNameKr: "쩐 민 득",
      farmName: "고구마 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 8)
    },
    {
      id: "history-5",
      workerNameLocal: "Bùi Thị Lan",
      workerNameKr: "부이 티 란",
      farmName: "수박 재배 농가 A",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(0, 13)
    },
    {
      id: "history-6",
      workerNameLocal: "Vũ Văn Tùng",
      workerNameKr: "부 반 뚱",
      farmName: "고추 재배 농가 A",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(0, 12)
    },
    {
      id: "history-7",
      workerNameLocal: "Đặng Thị Thu",
      workerNameKr: "당 티 투",
      farmName: "오이 재배 농가 A",
      courseTitle: "온열질환 예방",
      completedAt: daysAgo(0, 15)
    },
    {
      id: "history-8",
      workerNameLocal: "Ngô Văn Hải",
      workerNameKr: "응오 반 하이",
      farmName: "참다래 재배 농가 A",
      courseTitle: "온열질환 예방",
      completedAt: daysAgo(0, 14)
    },
    {
      id: "history-9",
      workerNameLocal: "Phạm Quốc Bảo",
      workerNameKr: "팜 꾸옥 바오",
      farmName: "마늘 재배 농가 A",
      courseTitle: "온열질환 예방",
      completedAt: daysAgo(3, 11)
    },
    {
      id: "history-10",
      workerNameLocal: "Nguyễn Văn An",
      workerNameKr: "응우옌 반 안",
      farmName: "배 재배 농가 A",
      courseTitle: "온열질환 예방",
      completedAt: daysAgo(3, 10)
    },
    {
      id: "history-11",
      workerNameLocal: "Dương Văn Phúc",
      workerNameKr: "즈엉 반 푹",
      farmName: "콩 재배 농가 A",
      courseTitle: "농약 안전 취급",
      completedAt: daysAgo(0, 16)
    },
    {
      id: "history-12",
      workerNameLocal: "Lê Thị Mai",
      workerNameKr: "레 티 마이",
      farmName: "배추 재배 농가 A",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(10, 9)
    },
    {
      id: "history-13",
      workerNameLocal: "Phạm Quốc Bảo",
      workerNameKr: "팜 꾸옥 바오",
      farmName: "마늘 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 17)
    },
    {
      id: "history-14",
      workerNameLocal: "Vương Thị Hoa",
      workerNameKr: "브엉 티 화",
      farmName: "고구마 재배 농가 B",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 18)
    },
    {
      id: "history-15",
      workerNameLocal: "Trịnh Văn Sơn",
      workerNameKr: "찐 반 선",
      farmName: "마늘 재배 농가 C",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(0, 19)
    },
    {
      id: "history-16",
      workerNameLocal: "Đinh Thị Nga",
      workerNameKr: "딘 티 응아",
      farmName: "대파 재배 농가 B",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(0, 20)
    },
    {
      id: "history-17",
      workerNameLocal: "Mai Văn Đạt",
      workerNameKr: "마이 반 닷",
      farmName: "유자 재배 농가 A",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 21)
    },
    {
      id: "history-18",
      workerNameLocal: "Chu Thị Yến",
      workerNameKr: "쭈 티 옌",
      farmName: "배 재배 농가 B",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 22)
    },
    {
      id: "history-19",
      workerNameLocal: "Hồ Văn Khánh",
      workerNameKr: "호 반 카인",
      farmName: "마늘 재배 농가 B",
      courseTitle: "관리기 안전교육",
      completedAt: daysAgo(0, 23)
    },
    {
      id: "history-20",
      workerNameLocal: "Tô Thị Diệp",
      workerNameKr: "또 티 지엡",
      farmName: "대파 재배 농가 C",
      courseTitle: "예초기 안전교육",
      completedAt: daysAgo(0, 7)
    }
  ]
};

// Kept for the worker-facing course flow, which always plays the day's assigned demo video.
export const TODAY_COURSE = {
  id: "brush-cutter-01",
  titleKr: "예초기 작업 전 안전수칙",
  titleVi: "Quy tắc an toàn trước khi sử dụng máy cắt cỏ",
  descriptionVi: "Hãy xem video ngắn trước khi bắt đầu công việc hôm nay.",
  durationSeconds: 80,
  videoUrl: BRUSH_CUTTER_VIDEO_URL
};

export const STORAGE_KEY = "safefarm-demo-state-v7";
