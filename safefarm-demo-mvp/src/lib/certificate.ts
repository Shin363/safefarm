import { CourseMaterial, Worker } from "./demo-data";

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const PDF_WIDTH = 595.28;
const PDF_HEIGHT = 841.89;

type CertificateData = {
  worker: Worker;
  course: CourseMaterial | undefined;
  completedAt: Date;
};

function setFont(context: CanvasRenderingContext2D, size: number, weight = 400, italic = false) {
  context.font = `${italic ? "italic " : ""}${weight} ${size}px Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
}

function centeredText(
  context: CanvasRenderingContext2D,
  text: string,
  y: number,
  options: { size: number; weight?: number; color?: string; italic?: boolean }
) {
  setFont(context, options.size, options.weight, options.italic);
  context.fillStyle = options.color ?? "#182331";
  context.textAlign = "center";
  context.fillText(text, PAGE_WIDTH / 2, y);
}

function wrapCenteredText(
  context: CanvasRenderingContext2D,
  text: string,
  y: number,
  maxWidth: number,
  lineHeight: number,
  options: { size: number; weight?: number; color?: string; italic?: boolean }
) {
  setFont(context, options.size, options.weight, options.italic);
  context.fillStyle = options.color ?? "#182331";
  context.textAlign = "center";
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  });
  if (current) lines.push(current);
  lines.forEach((line, index) => context.fillText(line, PAGE_WIDTH / 2, y + index * lineHeight));
  return y + Math.max(lines.length - 1, 0) * lineHeight;
}

function dateLabel(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function registrationNumber(worker: Worker, completedAt: Date) {
  const date = [
    completedAt.getFullYear(),
    String(completedAt.getMonth() + 1).padStart(2, "0"),
    String(completedAt.getDate()).padStart(2, "0")
  ].join("");
  return `SF-${date}-${worker.passportLast4}`;
}

export function drawCertificate(canvas: HTMLCanvasElement, data: CertificateData) {
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return;

  const { worker, course, completedAt } = data;
  const courseKr = course?.titleKr ?? "예초기 안전교육";
  const courseVi = "An toàn khi sử dụng máy cắt cỏ";
  const issuedDate = dateLabel(completedAt);
  const certificateNumber = registrationNumber(worker, completedAt);

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  context.strokeStyle = "#1d2a38";
  context.lineWidth = 4;
  context.strokeRect(82, 82, PAGE_WIDTH - 164, PAGE_HEIGHT - 164);
  context.lineWidth = 1.5;
  context.strokeRect(116, 116, PAGE_WIDTH - 232, PAGE_HEIGHT - 232);

  centeredText(context, "교육이수 확인증", 260, { size: 62, weight: 800 });
  centeredText(context, "GIẤY XÁC NHẬN HOÀN THÀNH KHÓA HỌC AN TOÀN LAO ĐỘNG", 310, {
    size: 20,
    weight: 500,
    color: "#66717f"
  });
  context.fillStyle = "#243342";
  context.fillRect(PAGE_WIDTH / 2 - 55, 344, 110, 3);

  const rows = [
    ["○ 성 명", "Họ tên", worker.nameLocal.toUpperCase()],
    ["○ 신원확인", "Xác minh", `Passport **** ${worker.passportLast4}  /  Quốc tịch: Việt Nam`],
    ["○ 과목명", "Môn học", `${courseKr} / ${courseVi}`],
    ["○ 교육일시", "Thời gian", `${issuedDate}  /  온라인 안전교육`],
    ["○ 상호명", "Đơn vị", "SAFEFARM 안전교육센터"],
    ["○ 등록번호", "Số đăng ký", `제 ${certificateNumber} 호`]
  ];
  const rowStart = 445;
  const rowGap = 58;

  rows.forEach(([labelKr, labelVi, value], index) => {
    const y = rowStart + index * rowGap;
    context.textAlign = "left";
    setFont(context, 23, 600);
    context.fillStyle = "#273544";
    context.fillText(labelKr, 195, y);
    setFont(context, 16, 400);
    context.fillStyle = "#9aa4af";
    context.fillText(labelVi, 315, y);
    setFont(context, index === 0 ? 24 : 21, index === 0 || index === 2 ? 700 : 500);
    context.fillStyle = "#17212b";
    context.fillText(value, 445, y);
    context.strokeStyle = "#aeb8c2";
    context.lineWidth = 1;
    context.setLineDash([2, 3]);
    context.beginPath();
    context.moveTo(445, y + 13);
    context.lineTo(1045, y + 13);
    context.stroke();
    context.setLineDash([]);
  });

  centeredText(context, "위 사람은 근로자 안전보건교육으로", 835, { size: 25, weight: 500 });
  centeredText(context, "농업기계 취급 시 재해 예방 및 안전한 작업 방법에 관한", 885, { size: 25, weight: 500 });
  centeredText(context, `[ ${courseKr} ] 을 이수하였음을 확인합니다.`, 935, { size: 26, weight: 700 });

  wrapCenteredText(
    context,
    `Xác nhận người có tên trên đã hoàn thành khóa huấn luyện an toàn lao động [ ${courseVi} ].`,
    1025,
    830,
    37,
    { size: 20, weight: 500, color: "#687381", italic: true }
  );

  centeredText(context, issuedDate, 1375, { size: 24, weight: 500 });
  centeredText(context, "SAFEFARM 안전교육센터", 1490, { size: 39, weight: 800 });
  centeredText(context, "SAFEFARM Safety Training Center", 1535, { size: 16, color: "#929eaa" });

  context.save();
  context.translate(918, 1480);
  context.strokeStyle = "#b84335";
  context.fillStyle = "#b84335";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, 48, 0, Math.PI * 2);
  context.stroke();
  context.textAlign = "center";
  setFont(context, 17, 700);
  context.fillText("SAFE", 0, -7);
  context.fillText("FARM", 0, 16);
  context.restore();
}

function bytes(value: string) {
  return new TextEncoder().encode(value);
}

function joinBytes(chunks: Uint8Array[]) {
  const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;
  chunks.forEach((chunk) => {
    result.set(chunk, offset);
    offset += chunk.length;
  });
  return result;
}

async function canvasToPdf(canvas: HTMLCanvasElement) {
  const jpegBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("수료증 이미지를 만들 수 없습니다."))), "image/jpeg", 0.96);
  });
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer());
  const content = `q\n${PDF_WIDTH} 0 0 ${PDF_HEIGHT} 0 0 cm\n/Im0 Do\nQ`;
  const objectBodies: Array<Uint8Array[]> = [
    [bytes("<< /Type /Catalog /Pages 2 0 R >>")],
    [bytes("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")],
    [bytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_WIDTH} ${PDF_HEIGHT}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`)],
    [bytes(`<< /Length ${bytes(content).length} >>\nstream\n${content}\nendstream`)],
    [
      bytes(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
      jpeg,
      bytes("\nendstream")
    ]
  ];
  const chunks: Uint8Array[] = [bytes("%PDF-1.4\n%SAFEFARM\n")];
  const offsets = [0];
  let currentLength = chunks[0].length;

  objectBodies.forEach((body, index) => {
    offsets.push(currentLength);
    const prefix = bytes(`${index + 1} 0 obj\n`);
    const suffix = bytes("\nendobj\n");
    chunks.push(prefix, ...body, suffix);
    currentLength += prefix.length + body.reduce((total, chunk) => total + chunk.length, 0) + suffix.length;
  });

  const xrefOffset = currentLength;
  const xref = ["xref", `0 ${objectBodies.length + 1}`, "0000000000 65535 f "];
  offsets.slice(1).forEach((offset) => xref.push(`${String(offset).padStart(10, "0")} 00000 n `));
  chunks.push(bytes(`${xref.join("\n")}\ntrailer\n<< /Size ${objectBodies.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
  return new Blob([joinBytes(chunks)], { type: "application/pdf" });
}

export async function downloadCertificate(canvas: HTMLCanvasElement, worker: Worker) {
  const pdf = await canvasToPdf(canvas);
  const url = URL.createObjectURL(pdf);
  const link = document.createElement("a");
  link.href = url;
  link.download = `SAFEFARM_교육이수확인증_${worker.nameLocal.replace(/\s+/g, "_")}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
