import { deleteTodo, setTodoStatus } from "@/app/actions";
import { LocalTime } from "@/components/LocalTime";
import { isDueForCheck, isEscalated, type Todo } from "@/lib/types";
import Link from "next/link";

const STATUS_STYLES: Record<Todo["status"], string> = {
  open: "bg-sky-950 text-sky-300 border-sky-800",
  waiting: "bg-amber-950 text-amber-300 border-amber-800",
  done: "bg-zinc-800 text-zinc-400 border-zinc-700",
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </span>
      <p className="whitespace-pre-wrap text-sm text-zinc-300">{value}</p>
    </div>
  );
}

export function TodoCard({ todo }: { todo: Todo }) {
  const escalated = isEscalated(todo);
  const due = isDueForCheck(todo);

  return (
    <div
      className={`rounded-xl border p-4 ${
        escalated
          ? "border-red-800 bg-red-950/30"
          : due
            ? "border-amber-800 bg-amber-950/20"
            : "border-zinc-800 bg-zinc-900"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3
          className={`font-medium text-white ${
            todo.status === "done" ? "line-through opacity-50" : ""
          }`}
        >
          {todo.title}
        </h3>
        <div className="flex shrink-0 items-center gap-1.5">
          {escalated && (
            <span className="rounded-full border border-red-800 bg-red-950 px-2 py-0.5 text-xs font-medium text-red-300">
              Escalate
            </span>
          )}
          {!escalated && due && (
            <span className="rounded-full border border-amber-800 bg-amber-950 px-2 py-0.5 text-xs font-medium text-amber-300">
              Check now
            </span>
          )}
          <span
            className={`rounded-full border px-2 py-0.5 text-xs capitalize ${STATUS_STYLES[todo.status]}`}
          >
            {todo.status}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {todo.description && (
          <Field label="What has to be done" value={todo.description} />
        )}
        {todo.owner && (
          <Field
            label="Owner of next step"
            value={todo.owner_is_me ? `${todo.owner} (me)` : todo.owner}
          />
        )}
        {todo.blockers && <Field label="Blockers" value={todo.blockers} />}
        {todo.next_actions && (
          <Field label="Next actions" value={todo.next_actions} />
        )}
      </div>

      {(todo.next_check_at || todo.escalate_at) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
          {todo.next_check_at && (
            <span>
              Next check: <LocalTime iso={todo.next_check_at} />
            </span>
          )}
          {todo.escalate_at && (
            <span className={escalated ? "font-medium text-red-400" : ""}>
              Escalate by: <LocalTime iso={todo.escalate_at} />
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 border-t border-zinc-800 pt-3 text-sm">
        {todo.status !== "done" ? (
          <form action={setTodoStatus.bind(null, todo.id, "done")}>
            <button className="text-emerald-400 hover:underline">Done</button>
          </form>
        ) : (
          <form action={setTodoStatus.bind(null, todo.id, "open")}>
            <button className="text-sky-400 hover:underline">Reopen</button>
          </form>
        )}
        {todo.status === "open" && (
          <form action={setTodoStatus.bind(null, todo.id, "waiting")}>
            <button className="text-amber-400 hover:underline">Waiting</button>
          </form>
        )}
        <Link
          href={`/todos/${todo.id}/edit`}
          className="text-zinc-400 hover:underline"
        >
          Edit
        </Link>
        <form action={deleteTodo.bind(null, todo.id)} className="ml-auto">
          <button className="text-zinc-500 hover:text-red-400 hover:underline">
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
