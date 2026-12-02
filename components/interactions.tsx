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

export function Reactions({ slug }: { slug: string }) {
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
      {(Object.keys(KIND_LABEL) as Kind[]).map((kind) => (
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

export function Comments({ slug }: { slug: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let waline: WalineInstance | null = null;
    if (el.current) {
      waline = init({
        el: el.current,
        serverURL: COMMENT_URL,
        path: walinePath(slug),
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
  }, [slug]);

  return <div ref={el} />;
}
