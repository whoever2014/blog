// 站点身份配置。
// 线上网址通过环境变量 NEXT_PUBLIC_BASE_URL 注入（见 .github/workflows/deploy.yml），
// 源码里不硬编码任何 GitHub 用户名。
export const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

// 自己的服务器（zlink.blog）：魔塔、点赞催更接口、评论、访问统计
export const API_URL = "https://zlink.blog";
export const GAME_URL = "https://zlink.blog/games/mota/";
export const GAME_RANK_URL = "https://zlink.blog/games/rank.html";
export const COMMENT_URL = "https://comment.zlink.blog";
export const UMAMI_SCRIPT = "https://stats.zlink.blog/script.js";
export const UMAMI_WEBSITE_ID = "01ccb94b-f094-490b-89af-20825c3c5b68";

export const SITE_NAME = "Qilin's Blog";
export const SITE_DESCRIPTION = "Qilin 的个人博客";
export const AUTHOR = "Qilin";
