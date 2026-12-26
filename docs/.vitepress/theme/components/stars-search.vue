<!-- 复用 VitePress 的导航按钮和快捷键，默认按仓库检索，文档仍可单独搜索。 -->
<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, ref, watch } from "vue";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { parseStars, searchStars } from "../../stars";
import markdown from "../../../topics/index.md?raw";

const DocumentSearch = defineAsyncComponent(() => import("@stars/document-search.vue"));
const emit = defineEmits<{ close: [] }>();
const documents = ref(false);
const dialog = ref<HTMLDialogElement>();
const query = ref("");
const selected = ref(0);
const stars = parseStars(markdown);
const results = computed(() => searchStars(stars, query.value));
const activeId = computed(() => (results.value.length ? "star-" + selected.value : undefined));

onMounted(() => dialog.value?.showModal());
watch(query, () => {
	selected.value = 0;
	dialog.value?.querySelector("ul")?.scrollTo(0, 0);
});

/** 中文输入法用 Enter 确认候选词时，不能同时打开仓库。 */
async function navigate(event: KeyboardEvent) {
	if (event.isComposing || !results.value.length) return;
	if (event.key === "Enter") {
		event.preventDefault();
		dialog.value?.querySelector<HTMLAnchorElement>("#" + activeId.value)?.click();
		return;
	}
	if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
	event.preventDefault();
	const count = results.value.length;
	selected.value = (selected.value + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
	await nextTick();
	dialog.value?.querySelector("#" + activeId.value)?.scrollIntoView({ block: "nearest" });
}
</script>

<template>
	<DocumentSearch v-if="documents" @close="emit('close')" />
	<dialog v-else ref="dialog" aria-label="搜索收藏仓库" @cancel.prevent="emit('close')" @click.self="emit('close')">
		<section>
			<header>
				<Input
					id="stars-query"
					v-model="query"
					autofocus
					type="search"
					role="combobox"
					aria-label="搜索收藏仓库"
					placeholder="仓库名、作者、链接或中英文描述"
					aria-controls="stars-results"
					:aria-expanded="!!results.length"
					:aria-activedescendant="activeId"
					@keydown="navigate"
				/>
				<Button variant="ghost" size="sm" @click="documents = true">搜文档</Button>
				<Button variant="ghost" size="sm" aria-label="关闭搜索" @click="emit('close')">✕</Button>
			</header>
			<p role="status">
				{{
					!query.trim()
						? "搜索 " + stars.length + " 个收藏仓库"
						: results.length
							? "找到 " + results.length + " 个仓库"
							: "没有找到匹配的仓库"
				}}
			</p>
			<ul id="stars-results" role="listbox" aria-label="仓库结果">
				<li v-for="(repo, i) in results" :key="repo.fullName" role="presentation">
					<a
						:id="'star-' + i"
						:href="repo.url"
						target="_blank"
						rel="noopener noreferrer"
						role="option"
						:aria-selected="selected === i"
						tabindex="-1"
					>
						<strong>{{ repo.fullName }}</strong>
						<span v-if="repo.description">{{ repo.description }}</span>
					</a>
				</li>
			</ul>
			<footer>↑ ↓ 选择　 Enter 打开 GitHub　 Esc 关闭</footer>
		</section>
	</dialog>
</template>

<style scoped>
dialog {
	/* 导航栏默认不换行，仓库的长描述需要在弹窗内折行。 */
	white-space: normal;
	position: fixed;
	inset: 0;
	margin: 8vh auto auto;
	padding: 0;
	border: none;
	border-radius: 12px;
	width: min(740px, 96vw);
	max-height: 84dvh;
	background: var(--vp-c-bg);
	color: var(--vp-c-text-1);
	box-shadow: var(--vp-shadow-5);
}
dialog::backdrop {
	background: var(--vp-backdrop-bg-color, rgba(0, 0, 0, 0.5));
}
section {
	padding: 14px;
	display: flex;
	flex-direction: column;
	max-height: 84dvh;
}
header {
	display: flex;
	align-items: center;
	gap: 4px;
}
input {
	min-width: 0;
	color: inherit;
}
p,
footer {
	font-size: 13px;
	color: var(--vp-c-text-2);
	padding: 8px 4px;
}
footer {
	border-top: 1px solid var(--vp-c-divider);
	padding-bottom: 0;
}
ul {
	overflow: auto;
	overscroll-behavior: contain;
	list-style: none;
	margin: 0;
	padding: 0;
}
a {
	display: block;
	padding: 10px 12px;
	border-radius: 7px;
	overflow-wrap: anywhere;
	line-height: 1.5;
}
a[aria-selected="true"],
a:hover {
	background: var(--vp-c-brand-soft);
}
strong {
	color: var(--vp-c-brand-1);
	font-size: 16px;
}
span {
	display: block;
	color: var(--vp-c-text-2);
	font-size: 14px;
}
</style>
