import type {ProfileConfig} from "../types/profileConfig";

/**
 * 用户资料配置
 * 用于侧边栏和页脚显示的个人信息
 */
export const profileConfig: ProfileConfig = {
    // 头像图片路径（无前导斜杠 = src/assets 目录，经 astro:assets 优化；以 / 开头 = public 目录）
    avatar: "assets/images/picture.webp",
    // 用户名/昵称（显示在头像下方）
    name: "LuvGaze",
    // 个人简介/签名（显示在用户名下方）
    bio: "Hello, Everyone.",

    // 社交链接列表（显示在简介下方）
    links: [
        {
            name: "qq",
            icon: "fa7-brands:qq",
            url: "https://qq.com/2773434682/",
            showName: false
        },
        {
            name: "GitHub",
            icon: "fa7-brands:github",
            url: "https://github.com/LuvGaze/",
            showName: false
        },
        {
            name: "Email",
            icon: "fa7-solid:envelope",
            url: "mailto:2773434682@qq.com",
            showName: false
        },
        {
            name: "RSS",
            icon: "fa7-solid:rss",
            url: "/rss/",
            showName: false
        }
    ],

    // 个人信息卡片外观（背景图可选）
    style: {
        // 背景图片路径：以 / 开头 = public 目录；无前导斜杠 = src/assets 目录
        backgroundImage: "assets/images/DesktopWallpaper/d8.webp",
        // 背景展示方式："banner" 顶部横幅，"cover" 整张卡片铺满
        backgroundMode: "cover",
        // 顶部横幅高度（仅 banner 模式生效）
        backgroundHeight: "7rem",
        // 背景透明度（0-1）
        backgroundOpacity: 0.8,
    },
};
