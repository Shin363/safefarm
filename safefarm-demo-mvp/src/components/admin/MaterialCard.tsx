"use client";

import { useState } from "react";
import { CourseMaterial } from "@/lib/demo-data";

export function MaterialCard({
  material,
  onAssignToday
}: {
  material: CourseMaterial;
  onAssignToday?: (id: string) => void;
}) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <article className="material-card">
      <div className="material-card-head">
        <span className="material-code">{material.code}</span>
        <span className="material-category">{material.category}</span>
      </div>
      <h3>{material.titleKr}</h3>
      <p>{material.descriptionKr}</p>
      <div className="material-tags">
        <span className="material-tag">{material.language}</span>
        <span className="material-tag">{material.durationLabel}</span>
        <span
          className={`material-tag ${material.reviewStatus === "감수 중" ? "review-pending" : ""}`}
        >
          {material.reviewStatus}
        </span>
      </div>

      {showPreview && (
        <div className="material-preview-video">
          <video src={material.videoUrl} controls playsInline />
        </div>
      )}

      <div className="material-actions">
        <button type="button" className="button outline small" onClick={() => setShowPreview((v) => !v)}>
          {showPreview ? "미리보기 닫기" : "미리보기"}
        </button>
        {onAssignToday && (
          <button type="button" className="button primary small" onClick={() => onAssignToday(material.id)}>
            오늘 교육 지정
          </button>
        )}
      </div>
    </article>
  );
}
