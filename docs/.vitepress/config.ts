import {
	setUserConfig,
	setGenerateSidebar,
	addChangelog2doc,
	copyReadmeMd,
} from "@ruan-cat/vitepress-preset-config/config";

import { description } from "../../package.json";
import { splitTopics } from "../split-topics";
import { adjustTitleFormat } from "../adjust-title-format";
import { shouldGenerateDerivedDocs } from "../derived-docs";
import { escapeVueInterpolations } from "../escape-vue-interpolations";
import { serveArtifacts } from "./serve-artifacts-plugin";
import { documentSearchAlias, searchOptions } from "./search";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const themeRoot = fileURLToPath(new URL("./theme", import.meta.url));

if (shouldGenerateDerivedDocs(process.env)) {
	// 为文档添加自动生成的changelog
	addChangelog2doc({ target: "./docs" });
	// 将 README.md 文件移动到指定要求的位置内，并重命名为 index.md
	copyReadmeMd("./docs");
	// 调整标题格式并拆分 topics 文件
	adjustTitleFormat();
	splitTopics();
}

// VitePress 对用户 head 配置原样输出、不做 base 前缀改写；
// GitHub Pages 部署在 /stars-list/ 子路径下，favicon href 必须手动感知 base，否则线上 404。
const headIconHref = process.env.GITHUB_ACTIONS === "true" ? "/stars-list/favicon.svg" : "/favicon.svg";

const userConfig = setUserConfig(
	{
		title: "阮喵喵的github star列表",
		description,
		head: [["link", { rel: "icon", type: "image/svg+xml", href: headIconHref }]],
		themeConfig: {
			search: {
				provider: "local",
				options: {
					/** 分类标题（如 others）看不出命中了哪个仓库，首次搜索默认展开正文并显示高亮。 */
					detailedView: true,
					miniSearch: { searchOptions },
				},
			},
			editLink: { pattern: "https://github.com/ruan-cat/stars-list/blob/dev/docs/:path" },
			socialLinks: [{ icon: "github", link: "https://github.com/ruan-cat/stars-list" }],
		},
		vite: {
			resolve: {
				alias: {
					"@": themeRoot,
					...documentSearchAlias,
					/** 保留 VitePress 自带的按钮和快捷键，只替换它们打开的弹窗。 */
					"./VPLocalSearchBox.vue": fileURLToPath(new URL("./theme/components/stars-search.vue", import.meta.url)),
				},
			},
		},
	},
	{
		plugins: {
			llmstxt: {
				// 忽略首页复制粘贴的 README.md 内容
				ignoreFiles: ["index.md"],
			},
		},
	},
);

/** setUserConfig 的插件合并器会重建 vite.plugins；在其返回后追加本项目专用插件，避免被覆盖。 */
userConfig.vite ??= {};
userConfig.vite.plugins = [...(userConfig.vite.plugins ?? []), serveArtifacts(), tailwindcss()];

// TODO Explorer 是应用型页面，不需要文档页的 Copy/Download 工具条。
// preset 会在默认 markdown.config 中注入该组件；在保留其他 markdown 插件的前提下，
// 只针对 todos.md 的渲染结果移除这一个注入节点。
const defaultMarkdownConfig = userConfig.markdown?.config;
if (defaultMarkdownConfig) {
	userConfig.markdown = {
		...userConfig.markdown,
		config(md) {
			defaultMarkdownConfig(md);
			const render = md.renderer.render.bind(md.renderer);
			md.renderer.render = (tokens, options, env) => {
				const html = render(tokens, options, env);
				if (env?.relativePath === "todos.md") {
					return html.replace(/<CopyOrDownloadAsMarkdownButtons\s*\/>/g, "");
				}
				if (env?.relativePath === "prompts/index.md" || env?.relativePath?.startsWith("incidents/"))
					return escapeVueInterpolations(html);
				return html;
			};
		},
	};
}

// @ts-ignore
userConfig.themeConfig.sidebar = setGenerateSidebar({
	documentRootPath: "./docs",
});

export default userConfig;
