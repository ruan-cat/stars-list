import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";
import StarsSearch from "../stars-search.vue";

vi.mock("../../../../topics/index.md?raw", () => ({
	default: [
		"- [example/other](https://github.com/example/other) - Tools and table",
		"- [x-extends/vxe-table](https://github.com/x-extends/vxe-table) - 的表格解决方案",
		"- [x-extends/vxe-table](https://github.com/x-extends/vxe-table) - 的表格解决方案",
	].join("\n"),
}));
enableAutoUnmount(afterEach);

describe("仓库搜索弹窗", () => {
	test("中文子串直接返回唯一仓库链接，清空或无结果时不残留", async () => {
		const wrapper = mount(StarsSearch);
		const input = wrapper.get("input");
		await input.setValue("表格");
		await flushPromises();
		expect(wrapper.findAll("a")).toHaveLength(1);
		expect(wrapper.get("a").attributes("href")).toBe("https://github.com/x-extends/vxe-table");
		await input.setValue("不存在");
		await flushPromises();
		expect(wrapper.findAll("a")).toHaveLength(0);
		expect(wrapper.text()).toContain("没有找到");
		await input.setValue("");
		await flushPromises();
		expect(wrapper.text()).not.toContain("没有找到");
	});
	test("名称优先，方向键切换，重新输入后回到首条，中文输入法确认不跳转", async () => {
		const wrapper = mount(StarsSearch);
		const input = wrapper.get("input");
		await input.setValue("table");
		await flushPromises();
		const links = wrapper.findAll("a");
		expect(links[0].text()).toContain("vxe-table");
		await input.trigger("keydown", { key: "ArrowDown" });
		expect(links[1].attributes("aria-selected")).toBe("true");
		await input.setValue("vxe");
		await flushPromises();
		const link = wrapper.get("a");
		expect(link.attributes("aria-selected")).toBe("true");
		const click = vi.spyOn(link.element, "click").mockImplementation(() => {});
		await input.trigger("keydown", { key: "Enter", isComposing: true });
		expect(click).not.toHaveBeenCalled();
		await input.trigger("keydown", { key: "Enter" });
		expect(click).toHaveBeenCalledOnce();
	});
});
