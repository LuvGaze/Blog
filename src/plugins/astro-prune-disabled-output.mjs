import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 构建结束后清理「功能已关闭」却仍被原样复制进 dist 的资源。
 * public 目录会被逐文件复制，无法按开关排除，因此在 astro:build:done 阶段删除；
 * 只删除 dist 内的产物，public 下的源文件保持不动。
 *
 * @param {{ path: string, reason: string }[]} entries 相对 dist 根目录的路径
 */
export function pruneDisabledOutput(entries) {
	return {
		name: "prune-disabled-output",
		hooks: {
			"astro:build:done": ({ dir, logger }) => {
				if (!entries.length) return;

				const root = fileURLToPath(dir);
				for (const entry of entries) {
					const target = path.join(root, entry.path);
					if (!fs.existsSync(target)) continue;

					fs.rmSync(target, { force: true, recursive: true });
					logger.info(`跳过已关闭功能资源：${entry.path}（${entry.reason}）`);
				}
			},
		},
	};
}
