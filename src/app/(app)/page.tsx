import { TodoCard } from "@/components/TodoCard";
import { LocalTime } from "@/components/LocalTime";
import { createClient } from "@/lib/supabase/server";
import { isDueForCheck, isEscalated, type Todo } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

function Section({
  title,
  hint,
  todos,
  emptyText,
}: {
  title: string;
  hint?: string;
  todos: Todo[];
  emptyText: string;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline gap-2">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="text-sm text-zinc-500">
          {todos.length > 0 ? todos.length : ""} {hint}
        </span>
      </div>
      {todos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
          {emptyText}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {todos.map((t) => (
            <TodoCard key={t.id} todo={t} />
          ))}
        </div>
      )}
    </section>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("todos")
    .select("*")
    .neq("status", "done")
    .order("next_check_at", { ascending: true, nullsFirst: false });

  const todos = (data ?? []) as Todo[];

  const escalations = todos.filter((t) => isEscalated(t));
  const dueForCheck = todos.filter((t) => !isEscalated(t) && isDueForCheck(t));
  const seen = new Set([...escalations, ...dueForCheck].map((t) => t.id));
  const mine = todos.filter((t) => !seen.has(t.id) && t.owner_is_me);
  const waiting = todos.filter((t) => !seen.has(t.id) && !t.owner_is_me);

  const upcoming = todos
    .filter((t) => t.next_check_at && new Date(t.next_check_at) > new Date())
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Every open loop, and what it&apos;s waiting on.
        </p>
      </div>

      <Section
        title="🚨 Needs escalation"
        hint="past the escalation threshold"
        todos={escalations}
        emptyText="Nothing needs escalating. Breathe."
      />
      <Section
        title="⏰ Due for check"
        hint="check time has passed"
        todos={dueForCheck}
        emptyText="No check-ins due right now."
      />
      <Section
        title="✋ My next steps"
        hint="I own the next move"
        todos={mine}
        emptyText="Nothing on you at the moment."
      />
      <Section
        title="⏳ Waiting on others"
        hint="delegated / awaiting response"
        todos={waiting}
        emptyText="You're not waiting on anyone."
      />

      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-white">
            📅 Upcoming check times
          </h2>
          <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
            {upcoming.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between px-4 py-2.5 text-sm"
              >
                <Link
                  href={`/todos/${t.id}/edit`}
                  className="text-zinc-200 hover:underline"
                >
                  {t.title}
                </Link>
                <span className="text-zinc-400">
                  <LocalTime iso={t.next_check_at!} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
