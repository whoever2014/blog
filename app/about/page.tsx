import fs from "fs";
import path from "path";
import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { TravelMap, type MapPlace } from "@/components/travel-map";
import { PLACES } from "@/lib/places";
import { PageComments, Reactions } from "@/components/interactions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "自我介绍" };

type Country = Feature<Geometry, { name: string }>;

// 像素地图：经纬度每 STEP 度一格，格子中心落在陆地上就算陆地
const STEP = 1.25; // 和小人的像素一样大
const TOP = 84;
const BOTTOM = -60; // 不画南极洲
const COLS = 360 / STEP;
const ROWS = (TOP - BOTTOM) / STEP;
// 两个地点至少隔几格，太近就推开（济南和北京）。手机上点击区域大，隔得更开
const MIN_GAP = 6;
const MIN_GAP_MOBILE = 9;

function getCountries(): Country[] {
  const file = path.join(
    process.cwd(),
    "node_modules/world-atlas/countries-110m.json"
  );
  const topo = JSON.parse(fs.readFileSync(file, "utf8")) as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<
    Geometry,
    { name: string }
  >;
  return fc.features;
}

// 构建时算好每个格子：. 海，l 陆地，v 去过的国家。客户端不用带地图数据
function getRows(): string[] {
  const visited = new Set(PLACES.map((p) => p.country));
  const countries = getCountries().map((c) => ({
    c,
    bounds: geoBounds(c),
    visited: visited.has(c.properties.name),
  }));

  const rows: string[] = [];
  for (let row = 0; row < ROWS; row++) {
    let line = "";
    for (let col = 0; col < COLS; col++) {
      const lon = -180 + (col + 0.5) * STEP;
      const lat = TOP - (row + 0.5) * STEP;
      const found = countries.find(({ c, bounds: [[w, s], [e, n]] }) => {
        if (lat < s || lat > n) return false;
        // 跨日期变更线的国家 w > e
        const inLon = w <= e ? lon >= w && lon <= e : lon >= w || lon <= e;
        return inLon && geoContains(c, [lon, lat]);
      });
      line += found ? (found.visited ? "v" : "l") : ".";
    }
    rows.push(line);
  }
  return rows;
}

// 地点换成格子坐标；离得太近的推开，靠上的那个名字放上面
function spread(gap: number) {
  const pts = PLACES.map((p) => ({
    x: (p.lon + 180) / STEP,
    y: (TOP - p.lat) / STEP,
    label: (p.label ?? "bottom") as MapPlace["label"],
  }));
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i];
      const b = pts[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d >= gap) continue;
      const push = (gap - d) / 2;
      const ux = d === 0 ? 0 : dx / d;
      const uy = d === 0 ? 1 : dy / d;
      a.x -= ux * push;
      a.y -= uy * push;
      b.x += ux * push;
      b.y += uy * push;
      (a.y < b.y ? a : b).label = "top";
    }
  }
  return pts;
}

// 桌面和手机各一套坐标（m 开头的是手机）
function getMapPlaces(): MapPlace[] {
  const desk = spread(MIN_GAP);
  const mobile = spread(MIN_GAP_MOBILE);
  return PLACES.map((p, i) => ({
    name: p.name,
    region: p.region,
    story: p.story,
    ...desk[i],
    mx: mobile[i].x,
    my: mobile[i].y,
    mlabel: mobile[i].label,
  }));
}

export default function AboutPage() {
  return (
    <div className="pb-16 pt-12 md:pt-16">
      {/* 地图比正文宽，大屏上铺开 */}
      <section className="mx-auto max-w-6xl px-2">
        <TravelMap rows={getRows()} places={getMapPlaces()} />
      </section>

      <section className="mx-auto mt-16 max-w-2xl border-t border-border px-6 pt-8">
        {/* 这页没有催更和"一般"，只留一个"喜欢" */}
        <Reactions slug="about" kinds={["like"]} />
      </section>

      <section className="mx-auto mt-10 max-w-2xl px-6">
        <PageComments path="/about/" />
      </section>
    </div>
  );
}
