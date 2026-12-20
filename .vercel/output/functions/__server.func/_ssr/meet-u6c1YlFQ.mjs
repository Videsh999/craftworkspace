//#region node_modules/.nitro/vite/services/ssr/assets/meet-u6c1YlFQ.js
var GOOGLE_MEET_NEW = "https://meet.google.com/new";
/** A real shared room. `/new` is rejected because every person would get a different call. */
function googleMeetHref(value) {
	if (!value) return "";
	const found = value.match(/https?:\/\/meet\.google\.com\/[a-z0-9/-]+/i) ?? value.match(/meet\.google\.com\/[a-z0-9/-]+/i);
	if (!found) return "";
	const raw = found[0].startsWith("http") ? found[0] : `https://${found[0]}`;
	try {
		const url = new URL(raw);
		if (url.hostname !== "meet.google.com" && url.hostname !== "www.meet.google.com") return "";
		const path = url.pathname.replace(/\/+$/, "");
		if (!path || path === "/new" || path === "/landing") return "";
		return `https://meet.google.com${path}`;
	} catch {
		return "";
	}
}
//#endregion
export { googleMeetHref as n, GOOGLE_MEET_NEW as t };
