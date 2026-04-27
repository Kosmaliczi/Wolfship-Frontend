import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export function useSectionNavigation(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || "home");
  const mainRef = useRef(null);
  const sectionRefs = useRef({});

  const currentActiveSection = useMemo(
    () => (sectionIds.includes(activeSection) ? activeSection : sectionIds[0] || "home"),
    [activeSection, sectionIds]
  );

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visible?.target?.id) {
            const nextId = visible.target.id;
            setActiveSection((prev) => (prev === nextId ? prev : nextId));
          }
        });
      },
      {
        root,
        threshold: [0.2, 0.4, 0.6],
        rootMargin: "-15% 0px -55% 0px",
      }
    );

    sectionIds.forEach((sectionId) => {
      const node = sectionRefs.current[sectionId];
      if (node) observer.observe(node);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [sectionIds]);

  const scrollToSection = useCallback((sectionId) => {
    const node = sectionRefs.current[sectionId];
    if (!node) return;

    setActiveSection((prev) => (prev === sectionId ? prev : sectionId));
    node.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const registerSection = useCallback(
    (sectionId) => (node) => {
      sectionRefs.current[sectionId] = node;
    },
    []
  );

  return { activeSection: currentActiveSection, mainRef, registerSection, scrollToSection };
}