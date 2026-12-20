import { S as useNavigate, b as Link, x as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { c as Route$11 } from "./router-Cex6epIE.mjs";
import { d as canEnroll } from "./actor-B-sPx1E6.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as PageHeader, o as Surface } from "./marks-_PwfjVw9.mjs";
import { t as EmployeeRecordForm } from "./enroll-employee-CpLVBoB0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/employees.new-CAXYKgj1.js
var import_jsx_runtime = require_jsx_runtime();
function NewEmployeePage() {
	const { me } = useWorkspace();
	const { department, role } = Route$11.useSearch();
	const navigate = useNavigate();
	if (!canEnroll(me.role)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/employees" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "People",
			title: "Add employee",
			description: "They join a specific department, in a role you are allowed to assign. The employee code is chosen for you.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/employees",
				className: "text-sm text-muted-foreground hover:text-foreground",
				children: "Back to directory"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
			className: "p-5 sm:p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployeeRecordForm, {
				initialDepartmentId: department,
				initialRole: role,
				onCancel: () => void navigate({ to: "/employees" })
			})
		})]
	});
}
//#endregion
export { NewEmployeePage as component };
