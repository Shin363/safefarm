"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

type QuizOption = {
  id: string;
  visual: string;
  labelVi: string;
  labelKr: string;
};

type QuizQuestion = {
  eyebrow: string;
  titleVi: string;
  titleKr: string;
  correctAnswer: string;
  errorVi: string;
  errorKr: string;
  options: QuizOption[];
};

const QUESTIONS: QuizQuestion[] = [
  {
    eyebrow: "TRƯỚC KHI LÀM VIỆC",
    titleVi: "Trang bị nào an toàn khi sử dụng máy cắt cỏ?",
    titleKr: "동력 예초기 작업 시 올바른 보호구를 선택하세요.",
    correctAnswer: "full-protection",
    errorVi: "Chưa đúng. Hãy mặc đầy đủ trang bị bảo hộ trước khi làm việc.",
    errorKr: "정답이 아닙니다. 작업 전 보호구를 모두 착용해야 합니다.",
    options: [
      {
        id: "casual",
        visual: "🧢👕🩴",
        labelVi: "Quần áo thường và dép",
        labelKr: "평상복과 슬리퍼"
      },
      {
        id: "full-protection",
        visual: "⛑️🥽🧤🥾",
        labelVi: "Mũ, kính, găng tay và giày bảo hộ",
        labelKr: "안전모·보안경·장갑·안전화"
      },
      {
        id: "light-protection",
        visual: "🧢😎👟",
        labelVi: "Mũ, kính râm và giày thể thao",
        labelKr: "모자·선글라스·운동화"
      }
    ]
  },
  {
    eyebrow: "TRONG KHI LÀM VIỆC",
    titleVi: "Phải giữ khoảng cách tối thiểu bao nhiêu với người và động vật?",
    titleKr: "작업 중 사람이나 동물과 얼마 이상 거리를 두어야 할까요?",
    correctAnswer: "15m",
    errorVi: "Chưa đúng. Vùng nguy hiểm của máy cắt cỏ là trong phạm vi 15 m.",
    errorKr: "정답이 아닙니다. 예초기 작업 반경 15m 이내에는 접근하면 안 됩니다.",
    options: [
      { id: "3m", visual: "3m", labelVi: "Ít nhất 3 mét", labelKr: "3m 이상" },
      { id: "10m", visual: "10m", labelVi: "Ít nhất 10 mét", labelKr: "10m 이상" },
      { id: "15m", visual: "15m", labelVi: "Ít nhất 15 mét", labelKr: "15m 이상" }
    ]
  }
];

export default function QuizPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const question = QUESTIONS[questionIndex];
  const isLastQuestion = questionIndex === QUESTIONS.length - 1;

  const submit = () => {
    if (selected !== question.correctAnswer) {
      setError(true);
      return;
    }

    if (!isLastQuestion) {
      setQuestionIndex((current) => current + 1);
      setSelected(null);
      setError(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    router.push(`/worker/${params.token}/sign`);
  };

  return (
    <main className="worker-shell quiz-shell">
      <header className="step-header">
        <span>Câu hỏi an toàn · 안전 퀴즈</span>
        <strong>2 / 3</strong>
      </header>

      <div className="quiz-question-progress" aria-label={`퀴즈 ${questionIndex + 1}번 / 총 ${QUESTIONS.length}문항`}>
        <div>
          {QUESTIONS.map((_, index) => (
            <i key={index} className={index <= questionIndex ? "active" : ""} />
          ))}
        </div>
        <strong>Câu {questionIndex + 1} / {QUESTIONS.length}</strong>
      </div>

      <section className="quiz-copy">
        <span className="eyebrow">{question.eyebrow}</span>
        <h1>{question.titleVi}</h1>
        <p>{question.titleKr}</p>
      </section>

      <div className="quiz-options">
        {question.options.map((option) => (
          <button
            type="button"
            key={option.id}
            className={`quiz-option ${selected === option.id ? "selected" : ""}`}
            aria-pressed={selected === option.id}
            onClick={() => {
              setSelected(option.id);
              setError(false);
            }}
          >
            <span className={questionIndex === 1 ? "distance-visual" : ""}>{option.visual}</span>
            <span className="quiz-option-copy">
              <strong>{option.labelVi}</strong>
              <small>{option.labelKr}</small>
            </span>
            <i className="quiz-radio" aria-hidden="true" />
          </button>
        ))}
      </div>

      {error && (
        <div className="error-message quiz-error" role="alert">
          <strong>{question.errorVi}</strong>
          <span>{question.errorKr}</span>
        </div>
      )}

      <button
        type="button"
        className="worker-primary-button full"
        onClick={submit}
        disabled={!selected}
      >
        {isLastQuestion ? "Hoàn thành câu hỏi" : "Câu hỏi tiếp theo"}
        <span aria-hidden="true">→</span>
      </button>

      <p className="quiz-source-note">Nội dung: Hướng dẫn sử dụng máy cắt cỏ an toàn · 동력 예초기 안전 이용 지침</p>
    </main>
  );
}
