import Link from "next/link";
import { getAllPosts } from "@/lib/mdx";
import { GAME_RANK_URL, GAME_URL, SITE_NAME } from "@/lib/config";
import type { PostMeta } from "@/types";

// 首页按系列分栏：系列名取自标题里“系列 - 篇名”的前半段，其余归到“其他”
const SERIES = [
  { name: "短租人生", note: "小说" },
  { name: "白描万物", note: "随笔" },
] as const;

function splitTitle(title: string) {
  const i = title.indexOf(" - ");
  return i === -1
    ? { series: "", name: title }
    : { series: title.slice(0, i), name: title.slice(i + 3) };
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="space-y-8">
      {posts.map((post) => (
        <li key={post.slug}>
          <article>
            <h3 className="mb-1 text-xl font-semibold leading-snug">
              <Link
                href={`/posts/${post.slug}`}
                className="text-foreground no-underline hover:underline"
              >
                {splitTitle(post.title).name}
              </Link>
            </h3>
            <time className="block text-sm text-muted-foreground">
              {formatDate(post.date)}
            </time>
            {post.description && (
              <p className="mt-2 text-foreground/85">{post.description}</p>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-6 flex items-baseline gap-3 border-b border-border pb-3 text-2xl font-semibold">
        {title}
        {note && (
          <span className="text-sm font-normal text-muted-foreground">
            {note}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}

// 首页封面：纯 CSS，不依赖图片，国内外加载都快
function Cover() {
  return (
    <section className="cover relative flex min-h-[62vh] items-start overflow-hidden border-b border-border md:items-end">
      <div className="relative mx-auto w-full max-w-2xl px-6 pb-14 pt-12 md:pt-24">
        <p className="mb-4 text-sm tracking-[0.3em] text-muted-foreground">
          短租人生 · 白描万物 · 魔塔
        </p>
        <h1 className="text-5xl font-semibold leading-none tracking-tight md:text-7xl">
          {SITE_NAME}
        </h1>
        <a
          href="#content"
          className="mt-10 inline-block text-sm text-muted-foreground no-underline hover:text-foreground"
        >
          往下读 ↓
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const posts = getAllPosts();
  const seriesNames: string[] = SERIES.map((s) => s.name);
  const others = posts.filter(
    (p) => !seriesNames.includes(splitTitle(p.title).series)
  );

  return (
    <>
    <Cover />
    <div id="content" className="mx-auto max-w-2xl scroll-mt-4 space-y-16 px-6 py-16">
      {SERIES.map(({ name, note }) => {
        const list = posts.filter((p) => splitTitle(p.title).series === name);
        if (list.length === 0) return null;
        return (
          <Section key={name} title={name} note={note}>
            <PostList posts={list} />
          </Section>
        );
      })}

      <Section title="游戏">
        <article>
          <h3 className="mb-1 text-xl font-semibold leading-snug">
            <a
              href={GAME_URL}
              className="text-foreground no-underline hover:underline"
            >
              新新魔塔
            </a>
          </h3>
          <p className="mt-2 text-foreground/85">
            网页版魔塔，可以云存档，通关成绩会进
            <a href={GAME_RANK_URL} className="mx-1">
              排行榜
            </a>
            。
          </p>
        </article>
      </Section>

      {others.length > 0 && (
        <Section title="其他">
          <PostList posts={others} />
        </Section>
      )}
    </div>
    </>
  );
}
