interface Star {
	fullName: string;
	url: string;
	description: string;
}

/** 同一仓库会出现在多个主题下。只收录 GitHub 仓库链接，以路径为准，不把描述中的链接当成结果。 */
export function parseStars(markdown: string): Star[] {
	const unique = new Map<string, Star>();
	for (const [, fullName, description] of markdown.matchAll(
		/^- \[[^\]]+\]\(https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?\)[ \t]*(?:-[ \t]*(.*))?$/gim,
	)) {
		const key = fullName.toLowerCase();
		const existing = unique.get(key);
		if (!existing)
			unique.set(key, { fullName, url: "https://github.com/" + fullName, description: description?.trim() ?? "" });
		else if (!existing.description && description) existing.description = description.trim();
	}
	return [...unique.values()];
}

/** 空格分隔的词必须全部出现在同一仓库。保留连字符和中文原文，让“表格”能匹配“的表格解决方案”。 */
export function searchStars(stars: Star[], input: string): Star[] {
	const query = input
		.trim()
		.toLowerCase()
		.replace(/^https?:\/\/github\.com\//, "")
		.replace(/\/$/, "");
	if (!query) return [];
	const terms = query.split(/\s+/);
	const matches = [];
	for (const repo of stars) {
		const path = repo.fullName.toLowerCase();
		const name = path.split("/")[1];
		const description = repo.description.toLowerCase();
		if (!terms.every((term) => path.includes(term) || description.includes(term))) continue;
		/** 完整路径和仓库名最优先，其次是名称前缀、名称片段、作者，最后才是描述；同级保留清单顺序。 */
		let rank = 4;
		if (path === query || name === query) rank = 0;
		else if (name.startsWith(query)) rank = 1;
		else if (terms.every((term) => name.includes(term))) rank = 2;
		else if (terms.every((term) => path.includes(term))) rank = 3;
		matches.push({ repo, rank });
	}
	return matches.sort((a, b) => a.rank - b.rank).map((match) => match.repo);
}
