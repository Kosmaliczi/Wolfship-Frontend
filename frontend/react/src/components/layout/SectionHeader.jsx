import { memo } from "react";

export const SectionHeader = memo(function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="section-header-wrap">
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      {title && <h2 className="section-big-title">{title}</h2>}
      {description && <p className="section-desc">{description}</p>}
    </div>
  );
});
