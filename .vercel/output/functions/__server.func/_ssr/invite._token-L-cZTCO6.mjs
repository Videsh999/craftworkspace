import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { M as ROLE_LABEL } from "./utils-BQsWgVP8.mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, d as Route$16 } from "./router-Cex6epIE.mjs";
import { t as authClient } from "./client-CVqXY6bk.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { i as useCurrentUserState } from "./workspace-DfvbB2lq.mjs";
import { n as Label, t as Input } from "./forms-qnETzSn8.mjs";
import { n as LogoMark } from "./shell-Bdt65LD_.mjs";
import { t as acceptInvitation, u as getInvitation } from "./people-B5k3Ip9x.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/invite._token-L-cZTCO6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function InvitePage() {
	const { token } = Route$16.useParams();
	const { user, isPending } = useCurrentUserState();
	const navigate = useNavigate();
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const q = useQuery({
		queryKey: ["invite", token],
		queryFn: () => getInvitation({ data: token })
	});
	const accept = useMutation({
		mutationFn: () => acceptInvitation({ data: token }),
		onSuccess: async (r) => {
			if (r.onboardingId) await navigate({
				to: "/onboarding/$onboardingId",
				params: { onboardingId: r.onboardingId }
			});
			else await navigate({ to: "/" });
		},
		onError: (e) => setError(e.message)
	});
	const invite = q.data;
	async function onCreate(e) {
		e.preventDefault();
		if (!invite) return;
		setError(null);
		setBusy(true);
		const fd = new FormData(e.currentTarget);
		const password = String(fd.get("password") ?? "");
		try {
			const res = await authClient.signUp.email({
				email: invite.email,
				password,
				name: invite.name
			});
			if (res.error) throw new Error(res.error.message || "Could not create account");
			try {
				const accepted = await acceptInvitation({ data: token });
				if (accepted.onboardingId) {
					await navigate({
						to: "/onboarding/$onboardingId",
						params: { onboardingId: accepted.onboardingId }
					});
					return;
				}
			} catch {}
			await navigate({ to: "/" });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center px-4 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xl font-semibold tracking-tight",
					children: "Lance"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.18em] text-muted-foreground uppercase",
					children: "Invitation"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-3xl border border-border bg-card p-6 shadow-soft",
				children: q.isPending || isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40" }) : !invite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold",
						children: "Invitation not found"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Ask a CEO, director or manager to send a new one."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "mt-6 inline-flex",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							children: "Sign in"
						})
					})
				] }) : invite.expired ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-semibold",
					children: "This invitation expired"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: [
						"Ask ",
						invite.orgName,
						" to enroll you again."
					]
				})] }) : invite.accepted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold",
						children: "Already accepted"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: [
							"Sign in with ",
							invite.email,
							" to open your portal."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "mt-6 inline-flex",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Sign in" })
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "font-display text-2xl font-semibold",
						children: ["Join ", invite.orgName]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: [
							invite.name,
							" · ",
							ROLE_LABEL[invite.role ?? "employee"],
							" · ",
							invite.employeeCode
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: invite.executive ? "Your first two weeks open on the executive desk after you join — kickoff, access and follow-through. Create a password for " + invite.email + "." : `Create a password for ${invite.email}. Nobody else sets it for you.`
					}),
					user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-3",
						children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-danger",
							children: error
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full",
							onClick: () => accept.mutate(),
							disabled: accept.isPending,
							children: accept.isPending ? "Opening…" : "Accept invitation"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-6 space-y-3",
						onSubmit: onCreate,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "password",
									children: "Create password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "password",
									name: "password",
									type: "password",
									required: true,
									minLength: 8,
									autoComplete: "new-password"
								})]
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-danger",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								className: "w-full",
								disabled: busy || false,
								children: busy ? "Creating…" : "Create account and join"
							})
						]
					})
				] })
			})]
		})
	});
}
//#endregion
export { InvitePage as component };
