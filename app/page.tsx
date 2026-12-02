import Link from "next/link";
import { Cover } from "@/components/sections";

// 首页：封面 + 个人简介。文章列表在 /fiction，游戏在 /play
export default function Home() {
  return (
    <>
      <Cover />
      <div className="mx-auto max-w-2xl space-y-5 px-6 py-16 text-lg leading-relaxed text-foreground/90">
        <p>你好，我是 Qilin。</p>
        <p>
          这里放我写的东西。
          <Link href="/fiction/">短租人生</Link>
          是一组短篇小说，人物和情节都是虚构的；白描万物是随笔，每篇写一样身边的东西。
        </p>
        <p>
          还有一个网页版的<Link href="/play/">魔塔</Link>，可以直接玩，能云存档。
        </p>
        <p>有想说的，在文章下面留言就好。</p>
      </div>
    </>
  );
}
