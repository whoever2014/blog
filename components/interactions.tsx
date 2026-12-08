"use client";

import { useEffect, useRef, useState } from "react";
import { init, type WalineInstance } from "@waline/client";
import { pageviewCount } from "@waline/client/pageview";
import "@waline/client/style";
import { API_URL, COMMENT_URL } from "@/lib/config";

// 文章页的互动：浏览量、点赞 / 点踩 / 催更、评论。
// 数据都在自己的服务器上：评论和浏览量走 Waline，点赞和催更走 zlink.blog/api。

type Kind = "like" | "dislike" | "cuigeng";
type Counts = Record<Kind, number>;

const KIND_LABEL: Record<Kind, string> = {
  like: "喜欢",
  dislike: "一般",
  cuigeng: "催更",
};

function walinePath(slug: string) {
  return `/posts/${slug}/`;
}

export function PageViews({ slug }: { slug: string }) {
  useEffect(() => {
    const abort = pageviewCount({
      serverURL: COMMENT_URL,
      path: walinePath(slug),
      lang: "zh-CN",
    });
    return () => abort();
  }, [slug]);

  return (
    <span>
      阅读 <span className="waline-pageview-count" data-path={walinePath(slug)}>-</span> 次
    </span>
  );
}

// kinds 不填就是文章页那三个；自我介绍这类页面只留"喜欢"
export function Reactions({
  slug,
  kinds = Object.keys(KIND_LABEL) as Kind[],
}: {
  slug: string;
  kinds?: Kind[];
}) {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [done, setDone] = useState<Partial<Record<Kind, boolean>>>({});

  useEffect(() => {
    fetch(`${API_URL}/api/react?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then(setCounts)
      .catch(() => {});
  }, [slug]);

  const send = (kind: Kind) => {
    if (done[kind]) return;
    setDone((d) => ({ ...d, [kind]: true }));
    fetch(`${API_URL}/api/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, kind }),
    })
      .then((r) => r.json())
      .then(setCounts)
      .catch(() => {});
  };

  return (
    <div className="flex flex-wrap gap-3">
      {kinds.map((kind) => (
        <button
          key={kind}
          type="button"
          onClick={() => send(kind)}
          disabled={done[kind]}
          className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:text-foreground"
        >
          {KIND_LABEL[kind]}
          {counts ? ` ${counts[kind]}` : ""}
        </button>
      ))}
    </div>
  );
}

// 分章的文章每章一个评论区：第一章沿用整篇的地址（老评论都在这里），后面的章节各用一个地址
function chapterPath(slug: string, chapter: number) {
  return chapter > 0
    ? `${walinePath(slug)}chapter-${chapter + 1}/`
    : walinePath(slug);
}

// 评论分两块：人写的在上面，可以留言；AI 生成的放在同一地址下的 ai/ 里，只读
export function Comments({ slug }: { slug: string }) {
  const [chapter, setChapter] = useState(0);
  const [aiCount, setAiCount] = useState(0);
  const path = chapterPath(slug, chapter);
  const aiPath = `${path}ai/`;

  // 分章器在拿到章节标题后（晚于这里挂上监听）才广播当前章节
  useEffect(() => {
    const onChange = (e: Event) =>
      setChapter((e as CustomEvent<{ index: number }>).detail.index);
    window.addEventListener("chapterchange", onChange);
    return () => window.removeEventListener("chapterchange", onChange);
  }, [slug]);

  // AI 区没有评论就整块不显示
  useEffect(() => {
    fetch(
      `${COMMENT_URL}/api/comment?type=count&url=${encodeURIComponent(aiPath)}`,
    )
      .then((r) => r.json())
      .then((d) => setAiCount(d?.data?.[0] ?? 0))
      .catch(() => setAiCount(0));
  }, [aiPath]);

  return (
    <div className="space-y-12">
      <WalineBox path={path} />
      {aiCount > 0 && (
        <div className="ai-comments">
          <h3 className="mb-4 text-lg font-semibold">AI 评论</h3>
          <WalineBox path={aiPath} />
        </div>
      )}
    </div>
  );
}

// 文章以外的页面（比如自我介绍）用的评论区：一块留言板，不分章，也没有 AI 区
export function PageComments({ path }: { path: string }) {
  return <WalineBox path={path} />;
}

function WalineBox({ path }: { path: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let waline: WalineInstance | null = null;
    if (el.current) {
      waline = init({
        el: el.current,
        serverURL: COMMENT_URL,
        path,
        lang: "zh-CN",
        dark: "html.dark",
        meta: ["nick", "mail"],
        requiredMeta: ["nick"],
        login: "disable",
        // 表情、GIF 搜索、图片上传都要连外网 CDN，国内不稳，关掉
        emoji: false,
        search: false,
        imageUploader: false,
        reaction: false,
        pageview: false,
        comment: false,
      });
    }
    return () => waline?.destroy();
  }, [path]);

  return <div ref={el} />;
}
