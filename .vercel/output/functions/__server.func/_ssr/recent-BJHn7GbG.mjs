//#region node_modules/.nitro/vite/services/ssr/assets/recent-BJHn7GbG.js
var KEY = "lance-recent";
function rememberView(item) {
	if (typeof window === "undefined") return;
	try {
		const prev = readRecent();
		const next = [{
			...item,
			at: Date.now()
		}, ...prev.filter((row) => !(row.kind === item.kind && row.id === item.id))].slice(0, 6);
		localStorage.setItem(KEY, JSON.stringify(next));
	} catch {}
}
function readRecent() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed.filter((row) => row?.title && row?.href) : [];
	} catch {
		return [];
	}
}
//#endregion
export { rememberView as n, readRecent as t };
