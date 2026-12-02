import { Section } from "@/components/sections";
import { GAME_RANK_URL, GAME_URL } from "@/lib/config";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "游戏" };

// 游戏本体放在服务器的 /games/ 下（不是 Next 页面），这里只做入口
export default function PlayPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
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
    </div>
  );
}
