<script setup lang="ts">
import { computed } from "vue";
import { ChevronDown, X } from "lucide-vue-next";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./select";

const props = defineProps<{
	modelValue: string;
	options: string[];
	placeholder: string;
	ariaLabel: string;
}>();
const emit = defineEmits<{ change: [string] }>();

/** 空字符串不能作为 SelectItem 的值，用哨兵表示「全部」。 */
const ALL_VALUE = "__all__";
const selectedValue = computed(() => props.modelValue || undefined);
const optionValues = computed(() => props.options.filter(Boolean));

/** 选中「全部」时把筛选值交回空字符串。 */
function update(value: string) {
	emit("change", value === ALL_VALUE ? "" : value);
}
</script>

<template>
	<Select :model-value="selectedValue" @update:model-value="update">
		<div
			class="grid h-10 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center rounded-md border border-input bg-background"
		>
			<SelectTrigger
				class="col-span-3 col-start-1 row-start-1 h-10 w-full border-0 bg-transparent px-3 shadow-none focus:ring-0 focus:ring-offset-0 [&>svg]:hidden"
				:class="modelValue ? 'pr-14' : 'pr-8'"
				:aria-label="ariaLabel"
			>
				<SelectValue :placeholder="placeholder" />
			</SelectTrigger>
			<button
				v-if="modelValue"
				class="z-10 col-start-2 row-start-1 inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
				type="button"
				:aria-label="`清空${ariaLabel}筛选`"
				@pointerdown.stop.prevent
				@click.stop="update(ALL_VALUE)"
			>
				<X class="size-3.5" aria-hidden="true" />
			</button>
			<ChevronDown class="pointer-events-none col-start-3 row-start-1 mr-3 size-4 opacity-50" aria-hidden="true" />
		</div>
		<SelectContent class="ui-select__content" position="popper" align="start" :side-offset="4">
			<SelectGroup>
				<SelectItem :value="ALL_VALUE">{{ placeholder }}</SelectItem>
				<SelectItem v-for="option in optionValues" :key="option" :value="option">{{ option }}</SelectItem>
			</SelectGroup>
		</SelectContent>
	</Select>
</template>

<style>
.ui-select__content {
	min-width: var(--reka-select-trigger-width);
	border-color: var(--vp-c-divider);
	background: var(--vp-c-bg);
	color: var(--vp-c-text-1);
}
.ui-select__content [data-reka-select-viewport] {
	max-height: min(320px, var(--reka-select-content-available-height, 320px));
	overflow-y: scroll !important;
	scrollbar-width: thin;
	scrollbar-color: var(--vp-c-text-3) transparent;
}
.ui-select__content [data-reka-select-viewport]::-webkit-scrollbar {
	display: block;
	width: 0.4rem;
	height: 0.4rem;
}
</style>
