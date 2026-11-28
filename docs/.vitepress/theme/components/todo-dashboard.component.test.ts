import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { TodoScanArtifact } from "../../../scripts/get-todo/types";
import TodoDashboard from "./TodoDashboard.vue";
import TodoFilters from "./TodoFilters.vue";

enableAutoUnmount(afterEach);

const artifact: TodoScanArtifact = {
	schemaVersion: 1,
	generatedAt: "2026-08-31T00:00:00.000Z",
	scan: {
		owner: "ruan-cat",
		repositoryScope: "owner",
		branchStrategy: ["main"],
		authMode: "public-only",
		completeness: "complete",
		extensions: [".md"],
		maxFileBytes: 1000,
	},
	summary: {
		repositoryCount: 1,
		scannedRepositoryCount: 1,
		todoCount: 1,
		unresolvedEmptyTodoCount: 0,
		skippedFileCount: 0,
		errorCount: 0,
	},
	repositories: [
		{
			fullName: "ruan-cat/demo",
			visibility: "public",
			selectedBranch: "main",
			status: "scanned",
			todoCount: 1,
			errors: [],
		},
	],
	todos: [
		{
			id: "todo-1",
			repo: "demo",
			path: "README.md",
			branch: "main",
			line: 1,
			kind: "markdown-inline",
			text: "document",
			todoAnnotation: "document",
			rawLine: "<!-- TODO document -->",
			sha: "sha",
			htmlUrl: "https://github.com/ruan-cat/demo/blob/main/README.md#L1",
			visibility: "public",
			language: "Markdown",
		},
	],
	errors: [],
};

function mountDashboard() {
	return mount(TodoDashboard, {
		attachTo: document.body,
		global: {
			plugins: [
				[
					VueQueryPlugin,
					{
						queryClient: new QueryClient({
							defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
						}),
					},
				],
			],
		},
	});
}

function mountFilters() {
	return mount(TodoFilters, {
		attachTo: document.body,
		props: {
			modelValue: { search: "", repo: "", branch: "", kind: "" },
			artifact,
		},
	});
}

describe("TodoFilters component contract", () => {
	test("opens the repository combobox and selects a repo from the list", async () => {
		const wrapper = mountFilters();
		const trigger = wrapper.get('[aria-label="仓库"]');
		await trigger.trigger("click");
		await flushPromises();
		expect(trigger.attributes("aria-expanded")).toBe("true");
		expect(document.body.querySelector('[aria-label="搜索仓库"]')).toBeTruthy();

		const demo = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')].find((option) =>
			option.textContent?.includes("demo"),
		);
		expect(demo).toBeTruthy();
		demo?.click();
		await flushPromises();

		const updates = wrapper.emitted("update:modelValue") as [[Record<string, string>]] | undefined;
		expect(updates?.at(-1)?.[0]).toMatchObject({ repo: "demo" });
	});

	test("shows a clear button only after a filter is selected and clears that filter", async () => {
		const wrapper = mount(TodoFilters, {
			attachTo: document.body,
			props: {
				modelValue: { search: "", repo: "demo", branch: "main", kind: "markdown-inline" },
				artifact,
			},
		});
		const clearRepo = wrapper.get('[aria-label="清空仓库筛选"]');
		expect(wrapper.get('[aria-label="清空分支筛选"]').exists()).toBe(true);
		expect(wrapper.get('[aria-label="清空类型筛选"]').exists()).toBe(true);
		await clearRepo.trigger("click");
		await flushPromises();
		const updates = wrapper.emitted("update:modelValue") as [[Record<string, string>]] | undefined;
		expect(updates?.at(-1)?.[0]).toMatchObject({ repo: "", branch: "main", kind: "markdown-inline" });
	});

	test("clears search text with the same clear button used by the selects", async () => {
		const wrapper = mount(TodoFilters, {
			attachTo: document.body,
			props: {
				modelValue: { search: "111", repo: "", branch: "", kind: "" },
				artifact,
			},
		});
		const clearSearch = wrapper.get('[aria-label="清空搜索"]');
		expect(clearSearch.classes()).toEqual(expect.arrayContaining(["size-6", "rounded-sm", "text-muted-foreground"]));
		expect(wrapper.get('[aria-label="搜索 TODO"]').attributes("type")).toBe("text");
		await clearSearch.trigger("click");
		await flushPromises();
		const updates = wrapper.emitted("update:modelValue") as [[Record<string, string>]] | undefined;
		expect(updates?.at(-1)?.[0]).toMatchObject({ search: "", repo: "", branch: "", kind: "" });
	});

	test("keeps the repository search empty instead of repeating the selected value", async () => {
		const wrapper = mount(TodoFilters, {
			attachTo: document.body,
			props: {
				modelValue: { search: "", repo: "demo", branch: "", kind: "" },
				artifact,
			},
		});
		await wrapper.get('[aria-label="仓库"]').trigger("click");
		await flushPromises();
		const search = document.body.querySelector<HTMLInputElement>('[aria-label="搜索仓库"]');
		expect(search).toBeTruthy();
		expect(search?.value).toBe("");
		expect(search?.getAttribute("placeholder")).toBe("搜索仓库…");
	});

	test("keeps the filter controls on their normal border after interaction", () => {
		const wrapper = mountFilters();
		const search = wrapper.get('[aria-label="搜索 TODO"]');
		expect(search.classes()).toContain("focus-visible:ring-0");
		expect(search.classes()).not.toContain("focus-visible:ring-2");
		const branch = wrapper.get('[aria-label="分支"]');
		expect(branch.classes()).toContain("focus:ring-0");
		expect(branch.classes()).not.toContain("focus:ring-2");
		expect(branch.element.parentElement?.className ?? "").not.toContain("focus-within:ring");
		const repo = wrapper.get('[aria-label="仓库"]');
		expect(repo.classes()).toContain("outline-none");
	});

	test("keeps the search and three select controls enabled and keyboard reachable", () => {
		const wrapper = mountFilters();
		expect(wrapper.get('[aria-label="搜索 TODO"]').attributes("type")).toBe("text");
		const controls = [
			wrapper.get('[aria-label="搜索 TODO"]'),
			wrapper.get('[aria-label="仓库"]'),
			wrapper.get('[aria-label="分支"]'),
			wrapper.get('[aria-label="类型"]'),
		];
		expect(controls.every((control) => control.attributes("disabled") === undefined)).toBe(true);
		expect(controls.every((control) => control.attributes("aria-disabled") !== "true")).toBe(true);
		expect(wrapper.find("[aria-label^='清空']").exists()).toBe(false);
		expect(wrapper.findAll("[aria-label]").map((item) => item.attributes("aria-label"))).toEqual([
			"筛选 TODO",
			"搜索 TODO",
			"仓库",
			"分支",
			"类型",
		]);
	});
});

describe("TodoDashboard loading and refresh contract", () => {
	let originalFetch: typeof globalThis.fetch;

	beforeEach(() => {
		originalFetch = globalThis.fetch;
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	test("exposes a retryable initial failure without fake counts", async () => {
		globalThis.fetch = vi
			.fn()
			.mockRejectedValueOnce(new Error("forced initial failure"))
			.mockResolvedValueOnce(new Response(JSON.stringify(artifact), { status: 200 }));
		const wrapper = mountDashboard();
		await vi.waitFor(() => expect(wrapper.get('[role="alert"]').text()).toContain("Failed to fetch TODO artifact"));

		expect(wrapper.get('[role="alert"]').text()).toContain("Failed to fetch TODO artifact");
		expect(wrapper.text()).not.toContain("0 可见 TODO");
		const refreshButton = wrapper.get('[aria-label="刷新快照"]');
		expect(refreshButton.attributes("disabled")).toBeUndefined();

		refreshButton.element.focus();
		await refreshButton.trigger("click");
		await vi.waitFor(() => expect(refreshButton.attributes("disabled")).toBeDefined());
		await vi.waitFor(() => expect(refreshButton.attributes("disabled")).toBeUndefined());
		await new Promise((resolve) => setTimeout(resolve, 30));
		expect(wrapper.text()).toContain("1 个仓库");
		expect(document.activeElement).toBe(refreshButton.element);
	});

	test("disables refresh while pending and coalesces duplicate clicks", async () => {
		let resolveRefresh: ((value: Response) => void) | undefined;
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(new Response(JSON.stringify(artifact), { status: 200 }))
			.mockImplementationOnce(
				() =>
					new Promise<Response>((resolve) => {
						resolveRefresh = resolve;
					}),
			);
		globalThis.fetch = fetchMock;
		const wrapper = mountDashboard();
		await vi.waitFor(() => expect(wrapper.text()).toContain("1 可见 TODO"));
		expect(wrapper.get('[role="status"][aria-live="polite"]').text()).toContain("1 可见 TODO");

		const refreshButton = wrapper.get('[aria-label="刷新快照"]');
		refreshButton.element.focus();
		await refreshButton.trigger("click");
		await vi.waitFor(() => expect(refreshButton.attributes("disabled")).toBeDefined());
		expect(refreshButton.attributes("aria-busy")).toBe("true");
		await refreshButton.trigger("click");
		expect(fetchMock).toHaveBeenCalledTimes(2);

		resolveRefresh?.(new Response(JSON.stringify(artifact), { status: 200 }));
		await vi.waitFor(() => expect(refreshButton.attributes("disabled")).toBeUndefined());
		await new Promise((resolve) => setTimeout(resolve, 30));
		expect(fetchMock).toHaveBeenCalledTimes(2);
		expect(document.activeElement).toBe(refreshButton.element);
	});
});
