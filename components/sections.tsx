import Link from "next/link";
import type { PostMeta } from "@/types";

// 标题里“系列 - 篇名”拆成两段，没有系列的归到“其他”
export function splitTitle(title: string) {
  const i = title.indexOf(" - ");
  return i === -1
    ? { series: "", name: title }
    : { series: title.slice(0, i), name: title.slice(i + 3) };
}

// 紧凑目录：一篇一行，标题在左，日期在右，中间点线连着。
// 日期直接取 frontmatter 的字符串，不经过 Date，免得时区换算差一天
export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="space-y-3">
      {posts.map((post) => (
        <li key={post.slug} className="flex items-baseline gap-3">
          <Link
            href={`/posts/${post.slug}`}
            className="text-lg text-foreground no-underline hover:underline"
          >
            {splitTitle(post.title).name}
          </Link>
          <span
            aria-hidden
            className="min-w-6 flex-1 border-b border-dotted border-border"
          />
          <time className="shrink-0 text-sm tabular-nums text-muted-foreground">
            {String(post.date).slice(0, 10)}
          </time>
        </li>
      ))}
    </ul>
  );
}

export function Section({
  id,
  title,
  note,
  href,
  children,
}: {
  id?: string;
  title: string;
  note?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="mb-6 flex items-baseline gap-3 border-b border-border pb-3 text-2xl font-semibold">
        {href ? (
          <Link
            href={href}
            className="text-foreground no-underline hover:underline"
          >
            {title}
          </Link>
        ) : (
          title
        )}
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

// 首页封面：只有背景图（public/cover.webp），样式见 globals.css 的 .cover
export function Cover() {
  return (
    <section
      className="cover relative min-h-[62vh] overflow-hidden border-b border-border"
      aria-hidden="true"
    />
  );
}
