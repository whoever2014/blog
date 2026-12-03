import { getAllPosts } from "@/lib/mdx";
import { PostList, Section, splitTitle } from "@/components/sections";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "文章" };

// 按系列分栏，其余归到“其他”
const SERIES = [
  { name: "短租人生", note: "小说" },
  { name: "白描万物", note: "随笔" },
  { name: "歪理邪说", note: "杂文" },
] as const;

export default function FictionPage() {
  const posts = getAllPosts();
  const seriesNames: string[] = SERIES.map((s) => s.name);
  const others = posts.filter(
    (p) => !seriesNames.includes(splitTitle(p.title).series)
  );

  return (
    <div className="mx-auto max-w-2xl space-y-16 px-6 py-16">
      {SERIES.map(({ name, note }) => {
        const list = posts.filter((p) => splitTitle(p.title).series === name);
        if (list.length === 0) return null;
        return (
          <Section key={name} title={name} note={note}>
            <PostList posts={list} />
          </Section>
        );
      })}

      {others.length > 0 && (
        <Section title="其他">
          <PostList posts={others} />
        </Section>
      )}
    </div>
  );
}
