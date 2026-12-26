// @vitest-environment node
import { readFileSync } from "node:fs";
import MiniSearch from "minisearch";
import { describe, expect, test } from "vitest";
import { searchOptions } from "../.vitepress/search";

describe("Stars 本地搜索", () => {
	/** 固定复现原来抢占预览的近似词，即使日后取消收藏也能覆盖这次故障。 */
	const index = new MiniSearch({ fields: ["text"], searchOptions });
	index.addAll([
		{ id: "others", text: "lkaleio/dubias Model fingerprint detection reference zhyese/fde-wiki FDE-Wiki" },
		{ id: "code", text: "zh-lx/code-inspector IDE" },
		{ id: "wiki", text: "wiki" },
	]);

	test("短词和尾部连字符只高亮 fde，避免预览先滚到 de、fe 或 ide", () => {
		for (const query of ["fde", "fde-", "FDE"]) {
			const hits = index.search(query);
			expect(hits, query).toHaveLength(1);
			expect(hits[0].id).toBe("others");
			expect(hits[0].terms).toEqual(["fde"]);
		}
	});

	test("完整仓库名排除只含 wiki 的章节，作者支持前缀输入", () => {
		for (const query of ["fde-wiki", "zhy"]) {
			const hits = index.search(query);
			expect(hits, query).toHaveLength(1);
			expect(hits[0].id).toBe("others");
		}
	});

	test("从当前 Stars 清单抽取三个仓库，按作者和仓库名找回所在章节", () => {
		const markdown = readFileSync(new URL("../topics/index.md", import.meta.url), "utf8");
		const topics = new MiniSearch({ fields: ["text"], searchOptions });
		const samples = new Map<string, string>();
		for (const section of markdown.split(/^## /m)) {
			const entries = [...section.matchAll(/^- \[([^\]]+)\]\(https:\/\/github\.com\/[^)]+\)(.*)$/gm)];
			if (!entries.length) continue;
			const id = section.split("\n", 1)[0].trim();
			/** 模拟搜索可见文本，保留描述中的干扰词，排除链接地址。 */
			topics.add({ id, text: entries.map(([, name, description]) => name + description).join("\n") });
			if (samples.size < 3) samples.set(entries[0][1], id);
		}
		expect(samples.size).toBe(3);
		for (const [name, id] of samples) {
			console.info(`${name} → ${id}`);
			expect(
				topics.search(name).map((hit) => hit.id),
				name,
			).toContain(id);
		}
	});
});
