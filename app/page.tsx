import Link from "next/link";
import { Cover } from "@/components/sections";

// 首页：封面 + 个人简介。文章列表在 /fiction，游戏在 /play
export default function Home() {
  return (
    <>
      <Cover />
      <div className="mx-auto max-w-2xl space-y-5 px-6 py-16 text-lg leading-relaxed text-foreground/90">
        <p>
          你好，我叫Qilin，我来自<Link href="/about/">这里</Link>。
        </p>
        <p>
          在这里你可以找到一些<Link href="/fiction/">我写的东西</Link>。
        </p>
        <p>
          还有一个网页版的<Link href="/play/">魔塔</Link>。
        </p>
        <p>看到这些字的朋友们，祝你开心。</p>
      </div>
    </>
  );
}
