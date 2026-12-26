// @vitest-environment node
import { readFileSync } from "node:fs";
import MiniSearch from "minisearch";
import { describe, expect, test } from "vitest";
import { searchOptions } from "../.vitepress/search";
import { parseStars, searchStars } from "../.vitepress/stars";

/** 固定真实描述片段和干扰项，取消收藏也不会丢失对应的回归场景。 */
const samples = [
	["example/tools", "Tools for Indie developers. Model detection, IDE reference, wiki, easy, zhou."],
	["example/other", "EasyEditor, fde-wiki and postcat"],
	["zhyese/fde-wiki", "FDE-Wiki"],
	["Aspirin0000/zhouli-translator", "合乎周礼：DeepSeek-powered Zhouli-style Chinese translator"],
	["Easy-Editor/EasyEditor", "用于构建可视化应用平台的插件化跨框架低代码引擎"],
	["weijunext/indie-hacker-tools", "收录独立开发者出海技术栈和工具"],
	["Postcatlab/postcat", "Postcat 是一个可扩展的 API 工具平台。集合基础的 API 管理和测试功能"],
	["x-extends/vxe-table", "vxe table 支持 vue2, vue3 的表格解决方案"],
	["xaboy/form-create-designer", "好用的Vue低代码可视化 AI 表单设计器，可以通过拖拽的方式快速创建表单"],
	["example/foo_bar.js", ""],
];

describe("按仓库检索 Stars", () => {
	const stars = parseStars(
		samples.map(([name, desc]) => `- [${name}](https://github.com/${name}) - ${desc}`).join("\r\n"),
	);
	const names = (query: string) => searchStars(stars, query).map((repo) => repo.fullName);

	const cases: [string, string[]][] = [
		[
			"zhyese/fde-wiki",
			[
				"fde",
				"FDE",
				"fde-",
				"fde-wiki",
				"de-wi",
				"zhy",
				"zhyese/fde",
				"fde wiki",
				"https://github.com/zhyese/fde-wiki/",
			],
		],
		["Aspirin0000/zhouli-translator", ["zhou", "zhouli", "周礼", "合乎周礼", "deepseek 周礼"]],
		["Easy-Editor/EasyEditor", ["easy", "easyeditor", "用于构建", "跨框架", "低代码引擎"]],
		[
			"weijunext/indie-hacker-tools",
			["indie", "indie hacker", "indie-hacker-tools", "独立开发者", "收录独立", " 出海  INDIE  "],
		],
		["Postcatlab/postcat", ["postc", "管理和测试", "工具平台", "API 测试"]],
		["x-extends/vxe-table", ["vxe", "表格", "的表格", "vue3 表格"]],
		["xaboy/form-create-designer", ["designer", "表单设计器", "拖拽", "通过拖拽"]],
		["example/foo_bar.js", ["foo_bar.js", "_bar.", ".js"]],
	];
	test.each(cases.flatMap(([name, queries]) => queries.map((query) => [query, name])))(
		"%s 首条命中 %s",
		(query, name) => {
			expect(names(query)[0]).toBe(name);
		},
	);

	test("同一描述词可找回多个仓库，名称命中优先于描述", () => {
		expect(names("低代码")).toEqual(["Easy-Editor/EasyEditor", "xaboy/form-create-designer"]);
		expect(names("fde-wiki")).toEqual(["zhyese/fde-wiki", "example/other"]);
	});

	test.each(["", "   ", "zznomatchq8291", "表格 周礼", "拖拽 fde", ".*", "[", "fde-wwiki"])(
		"%s 不跨仓拼接、猜词或解释正则",
		(query) => {
			expect(names(query)).toEqual([]);
		},
	);

	test("跨主题去重，忽略目录、外站和非仓库链接，允许空描述", () => {
		const text = [
			"- [目录](#others)",
			"- [a/b](https://example.com/a/b)",
			"- [a/b](https://github.com/a/b/issues)",
			"- [A/B](https://github.com/A/B)",
			"- [a/b](https://github.com/a/b) - 描述",
		].join("\n");
		expect(parseStars(text)).toEqual([{ fullName: "A/B", url: "https://github.com/A/B", description: "描述" }]);
	});

	test("通用词按精确名称、前缀、名称中段、作者、描述排列，同级不打乱", () => {
		const repos = ["a/other", "table/example", "a/vue-table", "a/table-kit", "b/table-view", "a/table"];
		const data = parseStars(repos.map((name) => `- [${name}](https://github.com/${name}) - table`).join("\n"));
		expect(searchStars(data, "table").map((repo) => repo.fullName)).toEqual([
			"a/table",
			"a/table-kit",
			"b/table-view",
			"a/vue-table",
			"table/example",
			"a/other",
		]);
	});

	test("从当天清单均匀抽样，完整路径和 URL 必须排首位", () => {
		const live = parseStars(readFileSync(new URL("../topics/index.md", import.meta.url), "utf8"));
		expect(live.length).toBeGreaterThanOrEqual(20);
		for (let i = 0; i < 20; i++) {
			const repo = live[Math.floor((i * (live.length - 1)) / 19)];
			for (const query of [repo.fullName, repo.url]) expect(searchStars(live, query)[0]).toBe(repo);
		}
	});
});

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
