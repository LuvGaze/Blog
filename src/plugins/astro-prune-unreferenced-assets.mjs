import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ASSET_EXTENSIONS = new Set([
	".avif",
	".cur",
	".gif",
	".ico",
	".jpeg",
	".jpg",
	".png",
	".svg",
	".webp",
	".woff",
	".woff2",
]);

// 参与「是否被引用」判定的文本产物
const TEXT_EXTENSIONS = new Set([".html", ".css", ".js", ".json", ".xml", ".txt"]);

function walk(dir, filter) {
	const result = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) result.push(...walk(full, filter));
		else if (filter(entry.name)) result.push(full);
	}
	return result;
}

/**
 * 清理 dist/_astro 下从未被任何页面/样式/脚本引用的图片字体等产物。
 *
 * Astro 的图片处理会为 `import.meta.glob` 命中的所有图片生成产物文件，
 * 即使这些图片最终没有被任何页面使用（例如已停用的壁纸）。这里在构建结束后
 * 按引用关系做一次回收，只处理 Astro 自己生成的 _astro 目录。
 */
export function pruneUnreferencedAssets() {
	return {
		name: "prune-unreferenced-assets",
		hooks: {
			"astro:build:done": ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const astroDir = path.join(root, "_astro");
				if (!fs.existsSync(astroDir)) return;

				const textFiles = walk(root, (name) => TEXT_EXTENSIONS.has(path.extname(name).toLowerCase()));
				const corpus = textFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");

				const assets = walk(astroDir, (name) => ASSET_EXTENSIONS.has(path.extname(name).toLowerCase()));
				let count = 0;
				let bytes = 0;

				for (const asset of assets) {
					const relative = `/${path.relative(root, asset).replace(/\\/g, "/")}`;
					// 同时匹配原始路径与 URL 编码后的路径
					if (corpus.includes(relative) || corpus.includes(encodeURI(relative))) continue;

					bytes += fs.statSync(asset).size;
					count++;
					fs.rmSync(asset, { force: true });
					logger.info(`移除未被引用的产物：${relative.replace("/_astro/", "_astro/")}`);
				}

				if (count > 0) {
					logger.info(
						`共移除 ${count} 个未被引用的产物，节省 ${(bytes / 1024 / 1024).toFixed(2)}MB`,
					);
				}
			},
		},
	};
}
