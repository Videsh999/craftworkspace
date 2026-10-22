import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { EmployeeRecordForm } from "@/components/enroll-employee";
import { PageHeader, Surface } from "@/components/marks";
import { useWorkspace } from "@/components/workspace";
import { canEnroll } from "@/lib/permissions";

export const Route = createFileRoute("/_app/employees/new")({
  validateSearch: (search: Record<string, unknown>) => ({
    department: typeof search.department === "string" ? search.department : "",
    role: typeof search.role === "string" ? search.role : "",
  }),
  component: NewEmployeePage,
});

function NewEmployeePage() {
  const { me } = useWorkspace();
  const { department, role } = Route.useSearch();
  const navigate = useNavigate();
  if (!canEnroll(me.role)) return <Navigate to="/employees" />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="People"
        title="Add employee"
        description="They join a specific department, in a role you are allowed to assign. The employee code is chosen for you."
        actions={
          <Link to="/employees" className="text-sm text-muted-foreground hover:text-foreground">
            Back to directory
          </Link>
        }
      />
      <Surface className="p-5 sm:p-6">
        <EmployeeRecordForm
          initialDepartmentId={department}
          initialRole={role}
          onCancel={() => void navigate({ to: "/employees" })}
        />
      </Surface>
    </div>
  );
}
