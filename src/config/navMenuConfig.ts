import {
    type NavBarConfig,
    type NavBarLink,
    type NavBarSearchConfig,
    NavBarSearchMethod,
} from "../types/navBarConfig";

/**
 * 导航菜单配置（后台「导航菜单」可编辑，专用树形编辑器）
 * 整棵导航树都在这里定义：父菜单与子项均可 增删/排序/改名/配图标/外链。
 * - 带 pageKey 的节点由 siteConfig.ts 中 pagesConfig 的页面总开关统一控制显隐，
 *   页面开启即显示、关闭即隐藏，不需要（也不应）在本文件重复设置；
 * - 不带 pageKey 的节点（如归档、分类、标签、关于、外链）并非独立功能页，
 *   用自身的 enabled 控制显隐（省略时视为显示）；
 * - 修改后需重新 build 生效。
 */
export interface NavMenuNode {
    /** 菜单显示名 */
    name: string;
    /** 跳转地址（站内路径或 https:// 外链） */
    url: string;
    /** 图标（iconify 名，如 material-symbols:home） */
    icon?: string;
    /** 是否为外部链接（新标签页打开） */
    external?: boolean;
    /** 是否显示（仅用于未关联页面开关的菜单节点；带 pageKey 时由此页面开关决定） */
    enabled?: boolean;
    /** 关联站点功能开关（pagesConfig 中的页面键），对应页面被关闭时该节点隐藏 */
    pageKey?: string;
    /** 子菜单项 */
    children?: NavMenuNode[];
}

export const navMenuConfig = {
    // 顶部导航树，按顺序从上到下显示
    menus: [
        {
            name: "主页",
            url: "/",
            enabled: true,
            icon: "material-symbols:home"
           },
        {
            name: "文章",
            url: "/archive/",
            enabled: false,
            icon: "material-symbols:article",
            children: [{
    name: "文章列表",
    url: "/posts/",
    icon: "material-symbols:view-list",
    pageKey: "postList"
   }, {
    name: "推文",
    url: "/circle/",
    icon: "material-symbols:public",
    pageKey: "circle"
   }, {
    name: "归档",
    url: "/archive/",
    enabled: false,
    icon: "material-symbols:archive"
   }, {
    name: "分类",
    url: "/categories/",
    enabled: false,
    icon: "material-symbols:folder-open-rounded"
   }, {
    name: "标签",
    url: "/tags/",
    enabled: false,
    icon: "material-symbols:tag-rounded"
   }]
           },
        {
            name: "记录",
            url: "#",
            enabled: true,
            icon: "material-symbols:camera-outdoor",
            children: [{
    name: "归档",
    url: "/archive/",
    enabled: true,
    icon: "material-symbols:archive"
   }, {
    name: "相册",
    url: "/gallery/",
    icon: "material-symbols:photo-library",
    pageKey: "gallery"
   }, {
    name: "番组计划",
    url: "/bangumi/",
    icon: "material-symbols:movie",
    pageKey: "bangumi"
   }, {
    name: "书架",
    url: "/books/",
    icon: "material-symbols:book-5",
    pageKey: "books"
   }, {
    name: "笔记本",
    url: "/notebooks/",
    icon: "material-symbols:menu-book-outline",
    pageKey: "notebooks"
   }, {
    name: "足迹",
    url: "/travel/",
    icon: "material-symbols:location-on",
    pageKey: "places"
   }]
           },
        {
            name: "娱乐",
            url: "#",
            enabled: true,
            icon: "material-symbols:sports-esports",
            children: [{
    name: "追番",
    url: "/anime/",
    icon: "material-symbols:live-tv",
    pageKey: "anime"
   }, {
    name: "影视",
    url: "/movies/",
    icon: "material-symbols:movie-outline-rounded",
    pageKey: "movies"
   }, {
    name: "游戏",
    url: "/games/",
    icon: "material-symbols:gamepad-rounded",
    pageKey: "games"
   }, {
    name: "规划",
    url: "/plans/",
    icon: "material-symbols:list-alt",
    pageKey: "routines"
   }]
           },
        {
            name: "生活",
            url: "#",
            enabled: true,
            icon: "material-symbols:local-cafe",
            children: [{
    name: "朋友圈",
    url: "/moments/",
    icon: "material-symbols:chat-bubble-outline",
    pageKey: "moments"
   }, {
    name: "网站导航",
    url: "/website/",
    icon: "material-symbols:public"
   }]
           },
        {
            name: "社交",
            url: "#",
            enabled: true,
            icon: "material-symbols:groups",
            children: [{
    name: "留言板",
    url: "/guestbook/",
    icon: "material-symbols:edit-outline",
    pageKey: "guestbook"
   }, {
    name: "友链",
    url: "/friends/",
    icon: "material-symbols:group",
    pageKey: "friends"
   }]
           },
        {
            name: "关于",
            url: "#",
            enabled: true,
            icon: "material-symbols:info",
            children: [{
    name: "关于我",
    url: "/about/",
    icon: "material-symbols:person"
   }, {
    name: "更新日志",
    url: "/changelog/",
    icon: "material-symbols:history",
    pageKey: "changelog"
   }, {
    name: "打赏",
    url: "/sponsor/",
    icon: "material-symbols:favorite",
    pageKey: "sponsor"
   }]
           },
        {
            name: "链接",
            url: "#",
            enabled: false,
            icon: "material-symbols:link",
            children: [{
    name: "GitHub",
    url: "https://github.com/LuvGaze/",
    external: true,
    icon: "fa7-brands:github"
   }, {
    name: "Gitee",
    url: "https://gitee.com/LuvGaze/",
    external: true,
    icon: "fa7-brands:gitee"
   }]
           }
    ],
};

/**
 * 导航栏配置：完全由上方 navMenuConfig 的菜单树驱动（后台「导航菜单」树形编辑器可改）。
 * 页面级开关由节点的 pageKey 关联 siteConfig.pages，页面关闭时该节点不显示（见 Navbar.astro）。
 * 此处只按节点的 enabled 过滤非页面类节点（如外链、归档等），不再重复判断页面开关。
 */
const nodeToLink = (node: NavMenuNode): NavBarLink | null => {
    if (node.enabled === false) return null;
    const link: NavBarLink = {
        name: node.name,
        url: node.url,
        ...(node.icon ? {icon: node.icon} : {}),
        ...(node.external ? {external: true} : {}),
        ...(node.pageKey ? {pageKey: node.pageKey} : {}),
    };
    if (node.children && node.children.length > 0) {
        const kids = node.children
            .map(nodeToLink)
            .filter((k): k is NavBarLink => k !== null);
        if (kids.length > 0) link.children = kids;
    }
    return link;
};

const getDynamicNavBarConfig = (): NavBarConfig => {
    const links: NavBarLink[] = navMenuConfig.menus
        .map(nodeToLink)
        .filter((l): l is NavBarLink => l !== null);
    return {links} as NavBarConfig;
};

// 导航栏搜索配置
// method: 搜索方式，可选 NavBarSearchMethod.PageFind（基于 PageFind 本地搜索引擎，值为 0）
export const navBarSearchConfig: NavBarSearchConfig = {
    method: NavBarSearchMethod.PageFind,
};

// 导航栏配置（由 navMenuConfig 菜单树动态生成）
export const navBarConfig: NavBarConfig = getDynamicNavBarConfig();
