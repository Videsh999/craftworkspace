import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { I as cn, M as ROLE_LABEL, n as ACCENT_LABEL, t as ACCENTS } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as useTheme, m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { t as authClient } from "./client-CVqXY6bk.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace, n as UserButton } from "./workspace-DfvbB2lq.mjs";
import { i as Textarea, n as Label, t as Input } from "./forms-qnETzSn8.mjs";
import { r as googleCalendarProbe } from "./meetings-DOExv0St.mjs";
import { n as PageHeader, o as Surface } from "./marks-_PwfjVw9.mjs";
import { p as updateEmployee } from "./people-B5k3Ip9x.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-Bkuu4znw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	"Profile",
	"Appearance",
	"Security",
	"Integrations",
	"Notifications"
];
function SettingsPage() {
	const { me, org } = useWorkspace();
	const [tab, setTab] = (0, import_react.useState)("Profile");
	const qc = useQueryClient();
	const save = useMutation({
		mutationFn: (data) => updateEmployee({ data }),
		onSuccess: async () => {
			toast.success("Profile saved");
			await qc.invalidateQueries({ queryKey: ["workspace"] });
		},
		onError: (e) => toast.error(e.message)
	});
	function onSubmit(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		save.mutate({
			id: me.id,
			name: String(fd.get("name") ?? me.displayName),
			email: me.email ?? "",
			phone: String(fd.get("phone") ?? ""),
			location: String(fd.get("location") ?? ""),
			bio: String(fd.get("bio") ?? ""),
			skills: String(fd.get("skills") ?? "")
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Account",
				title: "Settings",
				description: "Profile, appearance, security and integrations for this workspace."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 overflow-x-auto no-scrollbar",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(t),
					className: cn("h-9 shrink-0 rounded-full px-3 text-sm", tab === t ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"),
					children: t
				}, t))
			}),
			tab === "Profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
							person: me,
							size: "lg"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-lg font-semibold",
								children: me.displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: me.email ?? "No email on file"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									ROLE_LABEL[me.role],
									" · ",
									me.title,
									" · ",
									org.name
								]
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-6 grid gap-3 sm:grid-cols-2",
						onSubmit,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "name",
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "name",
									name: "name",
									defaultValue: me.displayName,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "phone",
									children: "Phone"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "phone",
									name: "phone",
									defaultValue: me.phone ?? ""
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "location",
									children: "Location"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "location",
									name: "location",
									defaultValue: me.location ?? ""
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "skills",
									children: "Skills"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "skills",
									name: "skills",
									defaultValue: me.skills.join(", ")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "bio",
									children: "Bio"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "bio",
									name: "bio",
									defaultValue: me.bio
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-2 flex justify-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									disabled: save.isPending,
									children: save.isPending ? "Saving…" : "Save profile"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 border-t border-border pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
					})
				]
			}) : null,
			tab === "Appearance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppearancePanel, {}) : null,
			tab === "Security" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecurityPanel, {}) : null,
			tab === "Integrations" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntegrationsPanel, {}) : null,
			tab === "Notifications" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Notifications"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "In-app alerts are on for assignments, mentions, reviews, meetings and missed deadlines. Email and push can follow once a mail provider is configured."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-muted-foreground",
						children: "Lance only records work you log or move — tasks, time entries, comments and status. There is no screen capture, keylogging or hidden monitoring."
					})
				]
			}) : null
		]
	});
}
function AppearancePanel() {
	const { theme, accent, density, setTheme, setAccent, setDensity } = useTheme();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
		className: "p-5 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Theme"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Applies instantly. Saved to your profile."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-2 sm:grid-cols-3",
					children: [
						"light",
						"dark",
						"system"
					].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setTheme(mode),
						className: cn("rounded-xl border px-3 py-3 text-left text-sm capitalize", theme === mode ? "border-brand bg-brand/10" : "border-border hover:bg-accent/40"),
						children: mode
					}, mode))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-sm font-semibold",
				children: "Accent"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: ACCENTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setAccent(a),
					className: cn("rounded-full border px-3 py-1.5 text-sm", accent === a ? "border-brand bg-brand/10" : "border-border hover:bg-accent/40"),
					children: ACCENT_LABEL[a]
				}, a))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-sm font-semibold",
				children: "Density"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex gap-2",
				children: ["comfortable", "compact"].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setDensity(d),
					className: cn("rounded-xl border px-3 py-2 text-sm capitalize", density === d ? "border-brand bg-brand/10" : "border-border hover:bg-accent/40"),
					children: d
				}, d))
			})] })
		]
	});
}
function SecurityPanel() {
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onChange(e) {
		e.preventDefault();
		setError(null);
		setBusy(true);
		const fd = new FormData(e.currentTarget);
		const currentPassword = String(fd.get("current") ?? "");
		const newPassword = String(fd.get("next") ?? "");
		try {
			const res = await authClient.changePassword({
				currentPassword,
				newPassword,
				revokeOtherSessions: true
			});
			if (res.error) throw new Error(res.error.message || "Could not change password");
			toast.success("Password updated");
			e.currentTarget.reset();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Password change is not available in this environment.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Change password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Use a long passphrase. Other sessions can be revoked when the platform supports it."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 grid gap-3 sm:max-w-md",
						onSubmit: onChange,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "current",
									children: "Current password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "current",
									name: "current",
									type: "password",
									required: true,
									autoComplete: "current-password"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "next",
									children: "New password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "next",
									name: "next",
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
								disabled: busy,
								children: busy ? "Updating…" : "Update password"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Email verification"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Invitation-based enrollment is the verification path today. Transactional email (reset links, verify-address mail) requires a mail provider on the auth server — not configured in this workspace yet."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Sessions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Your session expires with the signed-in cookie. Two-factor authentication can be enabled later without changing this product surface."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
					})
				]
			})
		]
	});
}
function IntegrationsPanel() {
	const probe = useQuery({
		queryKey: ["google-calendar-probe"],
		queryFn: () => googleCalendarProbe(),
		retry: false
	});
	const data = probe.data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Google Calendar & Meet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Meetings live in Lance. Join uses Google Meet. Creating a unique Meet conference requires Calendar event-write permission, which this connector does not expose yet."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-4 space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Google OAuth",
							value: "Via the connected Google Calendar account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "List calendars",
							value: "Supported when connected"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Search events",
							value: "Supported when connected"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Create event / Meet link",
							value: "Not available on this connector — paste the Meet URL after joining"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: probe.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Checking connection…"
					}) : data?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-ok",
						children: "Google Calendar is connected. You can read calendars; Meet rooms are still created in Meet itself."
					}) : data?.loginRequired && data.loginUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: data.loginUrl,
						target: "_blank",
						rel: "noreferrer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Connect Google Calendar" })
					}) : data?.pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Waiting for Google authorization…"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: data?.error || "Google Calendar is not connected for this viewer. Connect it from Grok, then return here."
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
			className: "p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-sm font-semibold",
				children: "Coming later"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Google Drive, Gmail, Slack and Microsoft Teams stay modular. Credentials never belong in the browser."
			})]
		})]
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "sm:text-right",
			children: value
		})]
	});
}
//#endregion
export { SettingsPage as component };
