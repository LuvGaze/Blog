import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 带 data-icon 属性的内联图标（astro-icon 的输出）
const ICON_RE = /<svg\b([^>]*?)data-icon="([^"]+)"([^>]*)>([\s\S]*?)<\/svg>/g;
// 其余纯图标 SVG（width/height 为 1em，且内部没有 defs/style/script，避免误伤插画与动画）
const PLAIN_ICON_RE = /<svg\b([^>]*?)>([\s\S]*?)<\/svg>/g;
const SPRITE_FILE = "icons-sprite.svg";
const SPRITE_URL = `/_astro/${SPRITE_FILE}`;

function toSymbolId(name) {
	return `i-${name.replace(/[^a-zA-Z0-9_-]+/g, "-")}`;
}

function isPlainIcon(attrs, inner) {
	return (
		/\bwidth="1em"/.test(attrs) &&
		/\bheight="1em"/.test(attrs) &&
		inner.length > 200 &&
		!/<(use|defs|style|script|image|foreignObject)\b/.test(inner)
	);
}

function listHtmlFiles(dir) {
	const result = [];
	const walk = (current) => {
		for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
			const full = path.join(current, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith(".html")) result.push(full);
		}
	};
	walk(dir);
	return result;
}

/**
 * 把每页重复内联的 astro-icon 图标收敛为一份外部 SVG sprite。
 *
 * 图标在每个页面的导航、侧边栏、页脚里反复出现，单个页面内联体积约 80KB，
 * 而且整站几乎完全相同。构建结束后把唯一图标写入 _astro/icons-sprite.svg，
 * 页面里只留 <use> 引用，既有缓存收益也能大幅减小 HTML。
 */
export function externalizeIcons() {
	return {
		name: "externalize-icons",
		hooks: {
			"astro:build:done": ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const htmlFiles = listHtmlFiles(root);
				const symbols = new Map();
				const files = [];

				// 第一遍：收集唯一图标
				for (const file of htmlFiles) {
					let html = fs.readFileSync(file, "utf8");
					let touched = false;

					html = html.replace(ICON_RE, (whole, before, name, after, inner) => {
						const attrs = `${before}${after}`;
						const viewBox = attrs.match(/\bviewBox="([^"]*)"/)?.[1] ?? "0 0 24 24";
						const id = toSymbolId(name);
						if (!symbols.has(id)) {
							symbols.set(id, { id, inner, viewBox });
						}
						touched = true;
						return `<svg${attrs}><use href="${SPRITE_URL}#${id}"></use></svg>`;
					});

					// 第二轮：处理没有 data-icon 的纯图标（按内容哈希去重）
					html = html.replace(PLAIN_ICON_RE, (whole, attrs, inner) => {
						if (!isPlainIcon(attrs, inner)) return whole;
						const viewBox = attrs.match(/\bviewBox="([^"]*)"/)?.[1] ?? "0 0 24 24";
						const id = `g-${createHash("sha1").update(inner).digest("hex").slice(0, 8)}`;
						if (!symbols.has(id)) {
							symbols.set(id, { id, inner, viewBox });
						}
						touched = true;
						return `<svg${attrs}><use href="${SPRITE_URL}#${id}"></use></svg>`;
					});

					if (touched) files.push({ file, html });
				}

				if (!symbols.size) return;

				const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${[...symbols.values()]
					.map(({ id, inner, viewBox }) => `<symbol id="${id}" viewBox="${viewBox}">${inner}</symbol>`)
					.join("")}</svg>`;

				fs.writeFileSync(path.join(root, "_astro", SPRITE_FILE), sprite);

				let before = 0;
				let after = 0;
				for (const { file, html } of files) {
					const original = fs.readFileSync(file, "utf8");
					before += original.length;
					after += html.length;
					fs.writeFileSync(file, html);
				}

				logger.info(
					`图标收敛：${symbols.size} 个唯一图标，HTML 共减少 ${((before - after) / 1024 / 1024).toFixed(2)}MB`,
				);
			},
		},
	};
}
