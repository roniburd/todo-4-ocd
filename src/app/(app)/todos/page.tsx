import { TodoCard } from "@/components/TodoCard";
import { createClient } from "@/lib/supabase/server";
import {
  isDueForCheck,
  isEscalated,
  type Area,
  type Todo,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const inputCls =
  "rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white outline-none focus:border-indigo-500";

export default async function TodosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: areaRows }, { data: todoRows }] = await Promise.all([
    supabase.from("areas").select("*").order("sort_order").order("name"),
    supabase
      .from("todos")
      .select("*")
      .order("next_check_at", { ascending: true, nullsFirst: false }),
  ]);

  const areas = (areaRows ?? []) as Area[];
  let todos = (todoRows ?? []) as Todo[];

  // Apply filters from the query string
  if (params.area) {
    todos = todos.filter((t) =>
      params.area === "none" ? t.area_id === null : t.area_id === params.area
    );
  }
  if (params.status) todos = todos.filter((t) => t.status === params.status);
  else todos = todos.filter((t) => t.status !== "done"); // hide done by default
  if (params.mine === "me") todos = todos.filter((t) => t.owner_is_me);
  if (params.mine === "others") todos = todos.filter((t) => !t.owner_is_me);
  if (params.owner) {
    const q = params.owner.toLowerCase();
    todos = todos.filter((t) => t.owner?.toLowerCase().includes(q));
  }
  if (params.flag === "escalated") todos = todos.filter((t) => isEscalated(t));
  if (params.flag === "due") todos = todos.filter((t) => isDueForCheck(t));

  // Group by area (collapsible)
  const groups: { key: string; name: string; items: Todo[] }[] = [
    ...areas.map((a) => ({
      key: a.id,
      name: a.name,
      items: todos.filter((t) => t.area_id === a.id),
    })),
    {
      key: "none",
      name: "No area",
      items: todos.filter((t) => t.area_id === null),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">All items</h1>
        <p className="text-sm text-zinc-400">
          Filter by area, owner, status, or attention flags.
        </p>
      </div>

      <form
        method="GET"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
      >
        <label className="text-sm text-zinc-300">
          <span className="mb-1 block text-xs text-zinc-500">Area</span>
          <select name="area" defaultValue={params.area ?? ""} className={inputCls}>
            <option value="">All areas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
            <option value="none">No area</option>
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          <span className="mb-1 block text-xs text-zinc-500">Status</span>
          <select name="status" defaultValue={params.status ?? ""} className={inputCls}>
            <option value="">Active (open + waiting)</option>
            <option value="open">Open</option>
            <option value="waiting">Waiting</option>
            <option value="done">Done</option>
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          <span className="mb-1 block text-xs text-zinc-500">Next step owner</span>
          <select name="mine" defaultValue={params.mine ?? ""} className={inputCls}>
            <option value="">Anyone</option>
            <option value="me">Me</option>
            <option value="others">Someone else</option>
          </select>
        </label>
        <label className="text-sm text-zinc-300">
          <span className="mb-1 block text-xs text-zinc-500">Owner contains</span>
          <input
            name="owner"
            defaultValue={params.owner ?? ""}
            placeholder="name…"
            className={inputCls}
          />
        </label>
        <label className="text-sm text-zinc-300">
          <span className="mb-1 block text-xs text-zinc-500">Attention</span>
          <select name="flag" defaultValue={params.flag ?? ""} className={inputCls}>
            <option value="">Any</option>
            <option value="escalated">Needs escalation</option>
            <option value="due">Due for check</option>
          </select>
        </label>
        <button className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
          Apply
        </button>
      </form>

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
          No items match these filters.
        </p>
      ) : (
        groups.map((g) => (
          <details key={g.key} open className="group">
            <summary className="mb-3 flex cursor-pointer list-none items-center gap-2 text-lg font-semibold text-white">
              <span className="text-zinc-500 transition-transform group-open:rotate-90">
                ▸
              </span>
              {g.name}
              <span className="text-sm font-normal text-zinc-500">
                {g.items.length}
              </span>
            </summary>
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              {g.items.map((t) => (
                <TodoCard key={t.id} todo={t} />
              ))}
            </div>
          </details>
        ))
      )}
    </div>
  );
}
