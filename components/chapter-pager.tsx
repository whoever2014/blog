"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// 文章里有两个以上的 h2（章节标题）时，一次只显示一章，底部翻页。
// 服务端照常输出全文，没有 JS 的读者和搜索引擎仍能看到全部内容。
export function ChapterPager({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [titles, setTitles] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const headings = Array.from(container.children).filter(
      (el) => el.tagName === "H2",
    );
    if (headings.length < 2) return;
    setTitles(headings.map((h) => h.textContent ?? ""));
    const match = window.location.hash.match(/^#chapter-(\d+)$/);
    const fromHash = match ? Number(match[1]) - 1 : 0;
    setCurrent(Math.min(Math.max(fromHash, 0), headings.length - 1));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || titles.length < 2) return;
    let chapter = 0;
    let seenHeading = false;
    for (const el of Array.from(container.children) as HTMLElement[]) {
      if (el.tagName === "H2") {
        if (seenHeading) chapter += 1;
        seenHeading = true;
      }
      el.style.display = chapter === current ? "" : "none";
    }
    // 告诉评论区现在是第几章，每章一个评论区
    window.dispatchEvent(
      new CustomEvent("chapterchange", { detail: { index: current } }),
    );
  }, [current, titles]);

  function goTo(index: number) {
    setCurrent(index);
    window.history.replaceState(null, "", `#chapter-${index + 1}`);
    containerRef.current
      ?.closest("article")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div ref={containerRef}>{children}</div>
      {titles.length >= 2 && (
        <nav className="not-prose mt-12 flex items-center justify-between gap-4 text-sm">
          {current > 0 ? (
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              className="rounded border border-border px-4 py-2 text-muted-foreground hover:text-foreground"
            >
              ← {titles[current - 1]}
            </button>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            {current + 1} / {titles.length}
          </span>
          {current < titles.length - 1 ? (
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              className="rounded border border-border px-4 py-2 text-muted-foreground hover:text-foreground"
            >
              {titles[current + 1]} →
            </button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
