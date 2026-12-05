import type {SiteConfig} from "../types/siteConfig";
import {getThemeHue} from "../utils/color";

/**
 * 站点基础配置
 * 这里包含网站的核心设置，修改后需要重启开发服务器才能生效
 */
const SITE_LANG = "zh_CN";

/**
 * 页面 / 功能总开关（唯一配置入口）
 *
 * 每项的 enabled 同时决定：
 * - 对应页面是否可访问（各页面守卫读取 siteConfig.pages，值由这里派生）
 * - 导航菜单中关联该 pageKey 的节点是否显示
 * - sitemap 是否收录该页面及其详情页
 * - 关闭后是否从构建产物中清理对应静态资源
 *
 * 因此开启或关闭某个页面只需要改这里一处，不要再到导航菜单里重复设置显隐。
 */
export interface PageEntry {
    /** 是否启用该页面 / 功能 */
    enabled: boolean;
    /** 列表页路由，用于 sitemap 排除与页面预取 */
    path: string;
    /** 该页面关闭时需要从 dist 中一并删除的 public 资源（相对 dist 根目录） */
    assets?: string[];
    /** 是否在页面 head 中预取该页面（适合会加载较重前端资源的页面） */
    prefetch?: boolean;
    /** 仅匹配该路由本身，不含其子路径（如文章列表关闭后文章详情仍需收录） */
    exact?: boolean;
}

export type PageKey = keyof SiteConfig["pages"];

export const pagesConfig: Record<PageKey, PageEntry> = {
    // 友链页面
    friends: {enabled: true, path: "/friends/", prefetch: true},
    // 朋友圈页面
    moments: {
        enabled: false,
        path: "/moments/",
        assets: ["assets/images/moments-cover.jpg"],
    },
    // 推文页面
    circle: {enabled: false, path: "/circle/"},
    // 打赏页面
    sponsor: {enabled: true, path: "/sponsor/", prefetch: true},
    // 留言板页面
    guestbook: {enabled: true, path: "/guestbook/", prefetch: true},
    // 番组计划页面
    bangumi: {enabled: false, path: "/bangumi/", prefetch: true},
    // 相册页面
    gallery: {enabled: true, path: "/gallery/", prefetch: true},
    // 追番页面
    anime: {enabled: true, path: "/anime/", prefetch: true},
    // 书架页面
    books: {enabled: true, path: "/books/"},
    // 影视页面
    movies: {enabled: true, path: "/movies/"},
    // 游戏页面
    games: {enabled: true, path: "/games/"},
    // 更新日志页面
    changelog: {enabled: true, path: "/changelog/"},
    // 规划页面
    routines: {enabled: false, path: "/plans/"},
    // 足迹页面
    places: {enabled: true, path: "/travel/"},
    // 笔记本页面
    notebooks: {enabled: true, path: "/notebooks/"},
    // 文章列表页面（关闭后仅隐藏列表页，文章详情页仍可访问）
    postList: {enabled: false, path: "/posts/", exact: true},
};

export const siteConfig: SiteConfig = {
    // 站点标题（显示在浏览器标签页和SEO中）
    title: "一只喵⁹",
    // 站点副标题（显示在主页横幅区域）
    subtitle: "❀ 等风听雨 ︱ 梅花落 ❀",
    // 站点域名（用于生成绝对URL、RSS等）
    site_url: "https://LuvGaze.com",
    // 站点描述（用于SEO和社交分享）
    description: "项目开发测试中 ~",
    // 站点关键词（用于SEO）
    keywords: ["LuvGaze", "Blog", "一只喵"],

    // 主题颜色配置
    themeColor: {
        // 主题主色（6位16进制 #RRGGBB）。主色精确等于该色，整套颜色族按其色相生成；
        // 注意：请填真实颜色（如 #78AB9C），填 #000000/#FFFFFF 等无彩色时没有色相，
        // 会退回默认色相族而看不到主色生效
        color: "#B39DDB",
        // 是否固定主题色（true=用户无法通过控制面板调整）
        fixed: true,
        // 默认主题模式："system"跟随系统，"light"亮色，"dark"暗色
        defaultMode: "system",
    },

    // 页面最大宽度（百分比），设为100表示全屏宽度
    pageWidth: 100,

    // 卡片样式配置
    card: {
        // 是否显示卡片边框
        border: true,
        // 卡片颜色是否跟随主题色
        followTheme: false,
    },

    // 网站图标（Favicon）配置
    favicon: [
        {
            // 图标路径（相对于public目录）
            src: "/favicon.ico",
            // 图标尺寸
            sizes: "32x32",
        },
    ],

    // 导航栏配置
    navbar: {
        logo: {
            // Logo类型："image"图片，"text"文字，"emoji"表情符号
            type: "image",
            // Logo值（图片路径、文字内容或表情符号）
            value: "assets/images/LuvGaze.webp",
            // Logo替代文本（用于无障碍访问）
            alt: "🍀",
        },
        // 导航栏标题（显示在Logo右侧）
        title: "一只喵⁹",
        // 导航栏是否全屏宽度
        widthFull: true,
        // 菜单对齐方式："left"左对齐，"center"居中，"right"右对齐
        menuAlign: "center",
        // 导航栏颜色是否跟随主题色
        followTheme: true,
        // 是否启用粘性导航栏（滚动时保持在顶部）
        stickyNavbar: true,
    },

    // 网站创建日期（用于计算网站运行时长）
    siteStartDate: "2024-10-01",
    // 时区设置（用于日期显示）
    timezone: "Asia/Shanghai",

    // 页面功能开关
    // 统一在文件上方的 pagesConfig 中配置（含路由、预取与产物清理），
    // 这里仅派生只读布尔值，供各页面守卫与组件读取；请勿直接修改本对象。
    pages: Object.fromEntries(
        Object.entries(pagesConfig).map(([key, page]) => [key, page.enabled]),
    ) as SiteConfig["pages"],

    // 是否显示分类栏（正文上方的「归档 + 各分类」标签条）
    categoryBar: false,

    // 朋友圈页封面配置（微信朋友圈风格）
    momentsCover: {
        enable: true,
        image: "/assets/images/moments-cover.jpg",
    },
    // 文章列表是否默认折叠长文章
    foldArticle: true,

    // 文章列表布局配置
    postListLayout: {
        // 默认布局模式："grid"网格，"list"列表
        defaultMode: "grid",
        // 移动端默认布局模式：与桌面端统一为网格
        mobileDefaultMode: "grid",
        // 是否显示文章标签
        showTags: true,
        // 文章描述显示行数（0表示不限制）
        descriptionLines: 3,
        // 是否允许用户切换布局模式
        allowSwitch: false,
        // 网格布局配置
        grid: {
            // 是否启用瀑布流布局
            masonry: true,
            // 列最小宽度（像素）：桌面端据此计算为 3 列，中等屏幕 2 列
            columnWidth: 240,
        },
    },

    // 文章详情页配置
    post: {
        // 提示框（Callouts）配置
        rehypeCallouts: {
            // 提示框主题："github" GitHub风格，"modern"现代风格
            theme: "github",
            // 是否启用Python Markdown Admonitions语法
            enablePythonMarkdownAdmonitions: false,
        },
        // 是否显示文章最后修改时间
        showLastModified: true,
        // 文章过时提醒阈值（天数），超过此天数会显示"本文已过时"提示
        outdatedThreshold: 30,
        // 是否启用分享海报功能
        sharePoster: true,
        // 是否自动生成OG图片（用于社交分享）
        generateOgImages: true,
    },

    // 番组计划（Bangumi）配置
    bangumi: {
        // Bangumi.tv 用户ID（用于拉取追番数据）
        userId: "xxxxxx",
        // 数据模式："dynamic"动态拉取，"static"静态数据
        mode: "dynamic",
        // Bangumi API地址
        apiUrl: "https://bgmapi.anibt.net",
        // Bangumi 条目基础URL
        subjectBaseUrl: "https://bgmmi.anibt.net/subject/",
        // 分类显示顺序
        categoryOrder: ["book", "anime", "music", "game"],
    },

    // Bilibili 追番配置
    anime: {
        bilibili: {
            // Bilibili 用户UID
            uid: "473335461",
        },
    },

    // 分页配置
    pagination: {
        // 每页显示文章数量
        postsPerPage: 20,
    },

    // 图片优化配置
    imageOptimization: {
        // 优化格式："webp" WebP格式，"avif" AVIF格式，"all"同时生成多种格式
        formats: "webp",
        // 图片质量（1-100）
        quality: 85,
        // 不需要referrer的域名列表（用于第三方图片CDN）
        noReferrerDomains: ["*.hdslb.com", "*.bilibili.com"],
    },

    // 站点语言
    lang: SITE_LANG,
};

// 主题色相：由主色 color 推导（未配置/非法时用默认色相）。themeColor 不再提供手动 hue 字段。
export const THEME_HUE = getThemeHue(siteConfig.themeColor.color);
