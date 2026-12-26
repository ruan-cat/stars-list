/** 项目弹窗通过独立别名懒加载原文档搜索，避免再次命中导航栏的替换规则。 */
export const documentSearchAlias = {
	"@stars/document-search.vue": "vitepress/dist/client/theme-default/components/VPLocalSearchBox.vue",
};

/** Stars 按标题整节索引。预览会滚到第一个高亮词，短仓库名被近似词抢先命中时，目标就会落在可视区外。 */
export const searchOptions = {
	/** 输入 fde 时只找原词及其前缀扩展，避免 de、fe、ide 等近似词抢占预览。 */
	fuzzy: false,
	/** 保留逐字输入体验，例如输入 zhy 就能找到 zhyese。仅匹配词首，不支持任意中间子串。 */
	prefix: true,
	/** 连字符会分词。搜 fde-wiki 时排除只含 wiki 的章节；两个词仍可能来自同一节的不同仓库。 */
	combineWith: "AND",
} as const;
