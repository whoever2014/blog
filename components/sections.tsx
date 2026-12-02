import Link from "next/link";
import { SITE_NAME } from "@/lib/config";
import type { PostMeta } from "@/types";

// 标题里“系列 - 篇名”拆成两段，没有系列的归到“其他”
export function splitTitle(title: string) {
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

export function PostList({ posts }: { posts: PostMeta[] }) {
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

export function Section({
  id,
  title,
  note,
  children,
}: {
  id?: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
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

// 首页封面：背景图在 public/cover.svg，样式见 globals.css 的 .cover
export function Cover() {
  return (
    <section className="cover relative flex min-h-[62vh] items-start overflow-hidden border-b border-border md:items-end">
      <div className="relative mx-auto w-full max-w-2xl px-6 pb-14 pt-12 md:pt-24">
        <h1 className="text-5xl font-semibold leading-none tracking-tight md:text-7xl">
          {SITE_NAME}
        </h1>
      </div>
    </section>
  );
}
