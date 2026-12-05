import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const JS_TYPES = new Set(["", "module", "text/javascript", "application/javascript"]);
// 太短的内容压缩收益有限，跳过
const MIN_LENGTH = 200;

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const STYLE_RE = /<style\b([^>]*)>([\s\S]*?)<\/style>/gi;

function readType(attrs) {
	const match = attrs.match(/\btype\s*=\s*["']([^"']*)["']/i);
	return (match?.[1] ?? "").trim().toLowerCase();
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
 * 构建结束后压缩 HTML 里的内联 <script> / <style>。
 * Astro 只压缩打包产物，`is:inline` 脚本（define:vars 注入配置的那些）和
 * 组件样式会带缩进与注释原样输出，而这些内容每页都重复，压缩后再上线能明显减小产物体积。
 */
export function minifyInlineAssets() {
	return {
		name: "minify-inline-assets",
		hooks: {
			"astro:build:done": async ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const jsCache = new Map();
				const cssCache = new Map();
				const stats = {
					js: { before: 0, after: 0 },
					css: { before: 0, after: 0 },
					failed: 0,
				};

				const minify = async (cache, code, options, file) => {
					if (cache.has(code)) return cache.get(code);
					try {
						const result = (
							await transform(code, { charset: "utf8", legalComments: "none", minify: true, ...options })
						).code.trim();
						cache.set(code, result);
						return result;
					} catch (error) {
						stats.failed++;
						logger.warn(
							`压缩失败，已跳过：${path.relative(root, file)}（${error instanceof Error ? error.message : error}）`,
						);
						cache.set(code, null);
						return null;
					}
				};

				const rewrite = async (html, regex, isScript, file) => {
					const chunks = [];
					let cursor = 0;
					const bucket = isScript ? stats.js : stats.css;

					for (const match of html.matchAll(regex)) {
						const attrs = match[1];
						const body = match[2];

						if (isScript) {
							if (/\bsrc\s*=/i.test(attrs)) continue;
							if (!JS_TYPES.has(readType(attrs))) continue;
						}
						if (body.trim().length < MIN_LENGTH) continue;

						const minified = await minify(
							isScript ? jsCache : cssCache,
							body,
							isScript ? { target: "es2019" } : { loader: "css" },
							file,
						);
						if (!minified || minified.length >= body.length) continue;

						const tag = isScript ? "script" : "style";
						chunks.push(html.slice(cursor, match.index), `<${tag}${attrs}>${minified}</${tag}>`);
						cursor = match.index + match[0].length;
						bucket.before += body.length;
						bucket.after += minified.length;
					}

					if (!chunks.length) return html;
					chunks.push(html.slice(cursor));
					return chunks.join("");
				};

				for (const file of listHtmlFiles(root)) {
					const original = fs.readFileSync(file, "utf8");
					let html = await rewrite(original, SCRIPT_RE, true, file);
					html = await rewrite(html, STYLE_RE, false, file);
					if (html !== original) fs.writeFileSync(file, html);
				}

				const report = (label, bucket) => {
					if (!bucket.before) return;
					logger.info(
						`内联 ${label} 压缩：${(bucket.before / 1024 / 1024).toFixed(2)}MB → ${(bucket.after / 1024 / 1024).toFixed(2)}MB（省 ${((bucket.before - bucket.after) / 1024 / 1024).toFixed(2)}MB）`,
					);
				};
				report("JS", stats.js);
				report("CSS", stats.css);
				if (stats.failed) logger.warn(`共 ${stats.failed} 处内联内容压缩失败已跳过`);
			},
		},
	};
}
