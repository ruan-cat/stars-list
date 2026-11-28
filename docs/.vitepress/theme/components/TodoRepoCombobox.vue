<!-- 仓库筛选。用 shadcn-vue Combobox 组合，搜索框和触发器样式来自 ui/combobox。 -->
<script setup lang="ts">
import { computed } from "vue";
import type { IconifyIcon } from "@iconify/vue";
import { Icon } from "@iconify/vue";
import { CheckIcon, ChevronDownIcon, XIcon } from "@lucide/vue";
import type { AcceptableValue } from "reka-ui";
import {
	Combobox,
	ComboboxAnchor,
	ComboboxCancel,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxList,
	ComboboxTrigger,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

export interface RepoOptionIcon {
	icon: IconifyIcon;
	color?: string;
}

const props = defineProps<{
	modelValue: string;
	options: string[];
	placeholder: string;
	ariaLabel: string;
	optionIcons?: Record<string, RepoOptionIcon>;
}>();
const emit = defineEmits<{ change: [string] }>();

/** 空字符串不能作为选项值，用哨兵表示「全部仓库」。 */
const ALL_VALUE = "__all__";
const selectedValue = computed(() => props.modelValue || undefined);
const selectedIcon = computed(() => (props.modelValue ? props.optionIcons?.[props.modelValue] : undefined));

/** 选中「全部」或清空时，把仓库筛选交回空字符串。 */
function update(value: AcceptableValue) {
	emit("change", !value || value === ALL_VALUE ? "" : String(value));
}

/** 弹层里的输入框只负责搜索，不回填当前选中值。 */
function emptySearchDisplay() {
	return "";
}
</script>

<template>
	<Combobox
		:model-value="selectedValue"
		:reset-model-value-on-clear="true"
		:reset-search-term-on-select="true"
		@update:model-value="update"
	>
		<ComboboxAnchor
			class="grid h-10 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center rounded-md border border-input bg-background"
		>
			<ComboboxTrigger as-child>
				<button
					type="button"
					class="col-span-3 col-start-1 row-start-1 flex h-10 min-w-0 items-center gap-2 bg-transparent px-3 text-left text-sm outline-none"
					:class="modelValue ? 'pr-14' : 'pr-8'"
					:aria-label="ariaLabel"
				>
					<Icon
						v-if="selectedIcon"
						class="size-4 shrink-0"
						:icon="selectedIcon.icon"
						:style="selectedIcon.color ? { color: selectedIcon.color } : undefined"
						width="16"
						height="16"
						aria-hidden="true"
					/>
					<span :class="cn('min-w-0 flex-1 truncate', !modelValue && 'text-muted-foreground')">
						{{ modelValue || placeholder }}
					</span>
				</button>
			</ComboboxTrigger>
			<ComboboxCancel v-if="modelValue" as-child>
				<button
					type="button"
					class="z-10 col-start-2 row-start-1 inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
					:aria-label="`清空${ariaLabel}筛选`"
				>
					<XIcon class="size-3.5" />
				</button>
			</ComboboxCancel>
			<ChevronDownIcon class="pointer-events-none col-start-3 row-start-1 mr-3 size-4 opacity-50" />
		</ComboboxAnchor>
		<ComboboxList class="todo-repo-combobox__list" align="start">
			<ComboboxInput
				class="sticky top-0 z-10 h-9 rounded-none border-0 border-b bg-popover px-3 shadow-none focus-visible:ring-0"
				placeholder="搜索仓库…"
				aria-label="搜索仓库"
				:display-value="emptySearchDisplay"
			/>
			<ComboboxEmpty>没有匹配的仓库</ComboboxEmpty>
			<ComboboxGroup>
				<ComboboxItem class="justify-start" :value="ALL_VALUE" text-value="所有仓库">
					<span class="truncate">所有仓库</span>
					<ComboboxItemIndicator class="ml-auto">
						<CheckIcon />
					</ComboboxItemIndicator>
				</ComboboxItem>
				<ComboboxItem
					v-for="option in options"
					:key="option"
					class="justify-start"
					:value="option"
					:text-value="option"
				>
					<span class="flex min-w-0 items-center gap-2">
						<Icon
							v-if="optionIcons?.[option]"
							class="size-4 shrink-0"
							:icon="optionIcons[option].icon"
							:style="optionIcons[option].color ? { color: optionIcons[option].color } : undefined"
							width="16"
							height="16"
							aria-hidden="true"
						/>
						<span class="truncate">{{ option }}</span>
					</span>
					<ComboboxItemIndicator class="ml-auto">
						<CheckIcon />
					</ComboboxItemIndicator>
				</ComboboxItem>
			</ComboboxGroup>
		</ComboboxList>
	</Combobox>
</template>

<style>
.todo-repo-combobox__list {
	width: max(16rem, var(--reka-combobox-trigger-width));
	min-width: max(16rem, var(--reka-combobox-trigger-width));
	border-color: var(--vp-c-divider);
	background: var(--vp-c-bg);
	color: var(--vp-c-text-1);
}
.todo-repo-combobox__list input {
	border-color: var(--vp-c-divider);
}
.todo-repo-combobox__list [data-reka-combobox-viewport] {
	max-height: min(320px, var(--reka-combobox-content-available-height, 320px));
	overflow-y: scroll !important;
	scrollbar-width: thin;
	scrollbar-color: var(--vp-c-text-3) transparent;
}
.todo-repo-combobox__list [data-reka-combobox-viewport]::-webkit-scrollbar {
	display: block;
	width: 0.4rem;
	height: 0.4rem;
}
</style>
