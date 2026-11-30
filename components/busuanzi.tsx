"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// 不蒜子浏览量统计：按页面地址计数，脚本会把数字填进 busuanzi_value_* 的元素里。
// 站内跳转不会整页刷新，所以每次换页都重新加载一次脚本。
const SRC = "https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js";

export function BusuanziLoader() {
  const pathname = usePathname();

  useEffect(() => {
    document.getElementById("busuanzi-script")?.remove();
    const s = document.createElement("script");
    s.id = "busuanzi-script";
    s.src = SRC;
    s.async = true;
    // 不蒜子靠 Referer 区分页面，浏览器默认跨站只发域名，这里让它带上完整地址
    s.referrerPolicy = "no-referrer-when-downgrade";
    document.body.appendChild(s);
  }, [pathname]);

  return null;
}

export function PageViews() {
  return (
    <span id="busuanzi_container_page_pv" style={{ display: "none" }}>
      阅读 <span id="busuanzi_value_page_pv" /> 次
    </span>
  );
}
