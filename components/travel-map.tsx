"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

// 地图上的一个点，x/y 是格子坐标，label 是名字放在点的上方还是下方（服务端算好）
// m 开头的是手机上用的一套：地图放大两倍，挨得近的点推得更开
export type MapPlace = {
  name: string;
  region: string;
  story?: string;
  x: number;
  y: number;
  label: "top" | "bottom";
  mx: number;
  my: number;
  mlabel: "top" | "bottom";
};

// 每行一个字符串：. 海，l 陆地，v 去过的国家
type Props = { rows: string[]; places: MapPlace[] };

// 海不涂底色，直接透出页面背景；只留很淡的波纹
const WAVE = "#2a3550";
const SAND = "#e9dca2";
const GREENS = ["#78c167", "#66b05a", "#559b4c"];
const VISITED = ["#a2cf68", "#90c15c", "#7eb150"];
const OUTLINE = "#1d2433";
const OUTLINE_TEXT = `-1px -1px 0 ${OUTLINE}, 1px -1px 0 ${OUTLINE}, -1px 1px 0 ${OUTLINE}, 1px 1px 0 ${OUTLINE}`;

// 小人：每个字符一个像素
// 原创小人，GBA 掌机那种画法：深色描边，每块颜色分亮暗。一个字符一个像素
const HERO = [
  "...oooooo...",
  "..oGGwwGGo..",
  ".oGGGGGGGGo.",
  ".ogggggggggo",
  ".oHHHHHHHHo.",
  ".oHssssssHo.",
  ".ossossosso.",
  ".okssssssko.",
  "..ooWWWWoo..",
  ".oBBWWWWBBo.",
  "osBBBBBBBBso",
  "oPbBBBBBBbPo",
  ".obbbbbbbbo.",
  ".oLLLooLLLo.",
  ".oLLo..oLLo.",
  ".oSSo..oSSo.",
];
// 第二帧：右脚抬起来，两帧交替就是走路
const HERO_STEP = [
  ...HERO.slice(0, 14),
  ".oLLo..oSSo.",
  ".oSSo...oo..",
];
const HERO_W = HERO[0].length;
const HERO_H = HERO.length;
const HERO_COLORS: Record<string, string> = {
  o: "#1b1b24", // 描边、眼睛
  G: "#3f9b4a", // 帽子
  g: "#2c6e36", // 帽檐
  w: "#7cc66f", // 帽子高光
  H: "#5a3a24", // 头发
  s: "#f6c79b", // 皮肤
  k: "#d79a6e", // 皮肤暗部
  W: "#f4f4f4", // 白领
  B: "#3a6ec4", // 外套
  b: "#284c8c", // 外套暗部
  P: "#a0683c", // 背包带
  L: "#2e3346", // 裤子
  S: "#7a4a2a", // 鞋
};

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

// 陆地格子按颜色拼成几条 path；挨着海的格子画成沙滩
function buildLand(rows: string[]) {
  const paths: Record<string, string> = {};
  const isSea = (c: number, r: number) =>
    r >= 0 && r < rows.length && c >= 0 && c < rows[r].length
      ? rows[r][c] === "."
      : false;
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ".") continue;
      const coast =
        isSea(c - 1, r) || isSea(c + 1, r) || isSea(c, r - 1) || isSea(c, r + 1);
      const shade = (hash(c >> 2, r >> 2) + (hash(c, r) & 1)) % 3;
      const color = coast ? SAND : (ch === "v" ? VISITED : GREENS)[shade];
      paths[color] = (paths[color] ?? "") + `M${c} ${r}h1v1h-1z`;
    }
  });
  return paths;
}

function Frame({ rows, className }: { rows: string[]; className: string }) {
  return (
    <g className={className}>
      {rows.flatMap((line, y) =>
        [...line].map((ch, x) =>
          ch === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={HERO_COLORS[ch]}
            />
          )
        )
      )}
    </g>
  );
}

// 两帧交替：走路时快，站着时慢（tm-f1 / tm-f2 的动画见下面的 <style>）
function Hero({ flip, moving }: { flip: boolean; moving: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${HERO_W} ${HERO_H}`}
      shapeRendering="crispEdges"
      className={`block h-auto w-full ${moving ? "tm-hop tm-walk" : ""}`}
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
      aria-hidden
    >
      <Frame rows={HERO} className="tm-f1" />
      <Frame rows={HERO_STEP} className="tm-f2" />
    </svg>
  );
}

// 窄屏（< md）：地图放大两倍，可以左右拖
const MOBILE = "(max-width: 767px)";
function subscribe(cb: () => void) {
  const mq = window.matchMedia(MOBILE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE).matches,
    () => false
  );

// 名字在点上方 / 下方；手机和桌面各一套
const LABEL_TOP = "top-auto bottom-full mb-0.5 mt-0";
const LABEL_BOTTOM = "bottom-auto top-full mt-0.5 mb-0";
const MD_LABEL_TOP = "md:top-auto md:bottom-full md:mb-0.5 md:mt-0";
const MD_LABEL_BOTTOM = "md:bottom-auto md:top-full md:mt-0.5 md:mb-0";
// 手机上的点击区域：32px，往名字那一侧延伸，济南和北京不会叠
const HIT_TOP = "-top-[15px]";
const HIT_BOTTOM = "top-px";

export function TravelMap({ rows, places }: Props) {
  const cols = rows[0]?.length ?? 1;
  const height = rows.length || 1;
  const land = useMemo(() => buildLand(rows), [rows]);
  const mobile = useMobile();

  const [selected, setSelected] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  // 小人位置：从第 from 站往第 to 站走了 k（0~1）
  const [hero, setHero] = useState({ from: 0, to: 0, k: 1 });
  const [moving, setMoving] = useState(false);
  const [flip, setFlip] = useState(false);

  const heroRef = useRef(hero);
  const raf = useRef(0);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const at = (p: MapPlace) =>
    mobile ? { x: p.mx, y: p.my } : { x: p.x, y: p.y };
  const pct = (p: { x: number; y: number }) => ({
    left: `${(p.x / cols) * 100}%`,
    top: `${(p.y / height) * 100}%`,
  });

  // 手机上把第 i 站滚到中间；桌面不能滚，什么也不发生
  function scrollTo(i: number, smooth: boolean) {
    const el = scroller.current;
    const p = places[i];
    if (!el || !p) return;
    el.scrollTo({
      left: (p.mx / cols) * el.scrollWidth - el.clientWidth / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }

  // 小人直线滑到选中的地点；系统设了减少动画就直接出现在那里
  function moveTo(target: number) {
    cancelAnimationFrame(raf.current);
    const cur = heroRef.current;
    const from = cur.k < 0.5 ? cur.from : cur.to;
    const set = (h: typeof hero) => {
      heroRef.current = h;
      setHero(h);
    };
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce || from === target) {
      set({ from: target, to: target, k: 1 });
      return;
    }
    const a = places[from];
    const b = places[target];
    setFlip(b.x < a.x);
    setMoving(true);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const duration = Math.min(300 + dist * 8, 1200);
    let t0 = -1;
    const step = (now: number) => {
      if (t0 < 0) t0 = now;
      const k = Math.min(1, (now - t0) / duration);
      set({ from, to: target, k });
      if (k < 1) raf.current = requestAnimationFrame(step);
      else setMoving(false);
    };
    raf.current = requestAnimationFrame(step);
  }

  function select(i: number) {
    setSelected(i);
    moveTo(i);
    scrollTo(i, true);
  }

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // 进页面时手机上把小人（第一站）滚到中间
  useEffect(() => {
    const el = scroller.current;
    const p = places[0];
    if (!el || !p) return;
    el.scrollLeft = (p.mx / cols) * el.scrollWidth - el.clientWidth / 2;
  }, [places, cols]);

  // 对话框打开时，点外面关掉
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (dialog.current?.contains(t) || t.closest("[data-marker]")) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    const n = places.length;
    if (n === 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      const i = selected === null ? 0 : (selected + d + n) % n;
      select(i);
      markers.current[i]?.focus({ preventScroll: true });
    } else if (e.key === "Enter" && e.target === e.currentTarget) {
      if (selected !== null) setOpen(true);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const current = selected !== null ? places[selected] : null;

  // 小人当前坐标：在两站之间按缓动插值
  let heroPos: { x: number; y: number } | null = null;
  if (places.length > 0) {
    const a = at(places[hero.from]);
    const b = at(places[hero.to]);
    const k = hero.k;
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    heroPos = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
  }

  return (
    <div
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-link"
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="地图：左右方向键切换地点，回车查看"
    >
      <style>{`
        .tm-marker:hover .tm-box, .tm-marker:focus-visible .tm-box, .tm-marker[aria-pressed="true"] .tm-box {
          animation: tm-bounce 0.5s ease-in-out infinite;
          border-color: #e0457b;
        }
        @keyframes tm-bounce { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
        .tm-hop { animation: tm-hop 0.3s ease-in-out infinite; }
        @keyframes tm-hop { 0%,100% { translate: 0 0 } 50% { translate: 0 -3px } }
        .tm-cursor { animation: tm-blink 1s steps(1) infinite; }
        @keyframes tm-blink { 50% { opacity: 0 } }
        /* 小人两帧轮流显示；走路时切得快 */
        .tm-f1 { animation: tm-frame1 1.2s steps(1) infinite; }
        .tm-f2 { animation: tm-frame2 1.2s steps(1) infinite; }
        @keyframes tm-frame1 { 0% { opacity: 1 } 50% { opacity: 0 } }
        @keyframes tm-frame2 { 0% { opacity: 0 } 50% { opacity: 1 } }
        .tm-walk .tm-f1, .tm-walk .tm-f2 { animation-duration: 0.3s; }
        @media (prefers-reduced-motion: reduce) {
          .tm-marker .tm-box, .tm-hop, .tm-cursor, .tm-f1 { animation: none !important; }
          .tm-f2 { display: none; }
        }
        /* 淡出到页面背景：手机左右是滚动边，只淡上下；桌面四周都淡 */
        .tm-mask {
          mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
          -webkit-mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
        }
        @media (min-width: 768px) {
          .tm-mask {
            mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, #000 60%, transparent 100%);
            -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, #000 60%, transparent 100%);
          }
        }
      `}</style>

      <div
        ref={scroller}
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        <div className="relative w-[200%] md:w-full">
          <svg
            viewBox={`0 0 ${cols} ${height}`}
            className="tm-mask block h-auto w-full"
            shapeRendering="crispEdges"
            aria-hidden
          >
            <defs>
              <pattern
                id="tm-waves"
                width={6}
                height={4}
                patternUnits="userSpaceOnUse"
              >
                <rect x={1} y={1} width={2} height={0.35} fill={WAVE} />
                <rect x={4} y={3} width={1.5} height={0.35} fill={WAVE} />
              </pattern>
            </defs>
            <rect width={cols} height={height} fill="url(#tm-waves)" />
            {Object.entries(land).map(([color, d]) => (
              <path key={color} d={d} fill={color} />
            ))}
          </svg>

          {/* 地点：可聚焦的按钮。位置用 CSS 变量，手机和桌面各取一套，不等 JS */}
          {places.map((p, i) => {
            const d = pct(p);
            const m = pct({ x: p.mx, y: p.my });
            return (
              <button
                key={p.name}
                ref={(el) => {
                  markers.current[i] = el;
                }}
                type="button"
                data-marker
                aria-label={`${p.name}，${p.region}`}
                aria-pressed={i === selected}
                className="tm-marker absolute left-(--ml) top-(--mt) -translate-x-1/2 -translate-y-1/2 p-1 outline-none md:left-(--l) md:top-(--t)"
                style={
                  {
                    "--l": d.left,
                    "--t": d.top,
                    "--ml": m.left,
                    "--mt": m.top,
                  } as React.CSSProperties
                }
                onClick={() => {
                  select(i);
                  setOpen(true);
                }}
              >
                <span
                  className={`absolute left-1/2 h-8 w-8 -translate-x-1/2 md:hidden ${
                    p.mlabel === "top" ? HIT_TOP : HIT_BOTTOM
                  }`}
                />
                <span className="tm-box block h-2.5 w-2.5 border-2 border-[#2f6fc4] bg-white" />
                <span
                  className={`pointer-events-none absolute left-1/2 block -translate-x-1/2 whitespace-nowrap font-mono text-xs font-bold leading-none text-white ${
                    p.mlabel === "top" ? LABEL_TOP : LABEL_BOTTOM
                  } ${p.label === "top" ? MD_LABEL_TOP : MD_LABEL_BOTTOM}`}
                  style={{ textShadow: OUTLINE_TEXT }}
                >
                  {p.name}
                </span>
              </button>
            );
          })}

          {/* 小人站在点的旁边，脚和点齐平 */}
          {heroPos && (
            <div
              className="pointer-events-none absolute -translate-y-full"
              style={{
                ...pct(heroPos),
                // 小人一个像素 = 地图一格，跟着地图一起缩放
                width: `${(HERO_W / cols) * 100}%`,
                marginLeft: 6,
                marginTop: 6,
                filter: `drop-shadow(1px 0 0 ${OUTLINE}) drop-shadow(-1px 0 0 ${OUTLINE}) drop-shadow(0 1px 0 ${OUTLINE}) drop-shadow(0 -1px 0 ${OUTLINE})`,
              }}
            >
              <Hero flip={flip} moving={moving} />
            </div>
          )}
        </div>
      </div>

      {/* 终端面板：地图下面，换一个地点就重新打字 */}
      {open && current && (
        <div ref={dialog} className="mx-auto mt-4 max-w-3xl px-2">
          <Terminal
            key={selected}
            text={`> ${current.name}${current.story ? `\n${current.story}` : ""}`}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}

// 标点后多停一下
const PAUSE = new Set([..."，。！？；：、,.!?;:\n"]);

function Terminal({ text, onClose }: { text: string; onClose: () => void }) {
  const chars = useMemo(() => [...text], [text]);
  const [reduce] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [count, setCount] = useState(reduce ? chars.length : 0);
  const done = count >= chars.length;

  useEffect(() => {
    if (done) return;
    const delay = count > 0 && PAUSE.has(chars[count - 1]) ? 220 : 40;
    const id = setTimeout(() => setCount((c) => c + 1), delay);
    return () => clearTimeout(id);
  }, [count, done, chars]);

  return (
    <div
      className="relative cursor-default border border-[#1c3a24] bg-black px-4 py-3 font-mono text-sm leading-relaxed text-[#33ff66]"
      onClick={() => setCount(chars.length)}
    >
      <button
        type="button"
        aria-label="关闭"
        className="absolute right-2 top-1 px-1 text-lg leading-none text-[#1f9a40] hover:text-[#33ff66]"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        ×
      </button>
      {/* 读屏直接读全文，不跟着一个字一个字念 */}
      <p className="sr-only" aria-live="polite">
        {text}
      </p>
      <p className="whitespace-pre-wrap break-words pr-6" aria-hidden>
        {chars.slice(0, count).join("")}
        <span
          className={`ml-0.5 inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-[#33ff66] ${
            reduce ? "" : "tm-cursor"
          }`}
        />
      </p>
    </div>
  );
}
