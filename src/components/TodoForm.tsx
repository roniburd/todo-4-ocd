"use client";

import type { Area, Todo } from "@/lib/types";
import { useEffect, useState } from "react";

function toLocalInputValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const inputCls =
  "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-white outline-none focus:border-indigo-500";
const labelCls = "mb-1 block text-sm font-medium text-zinc-300";

export function TodoForm({
  action,
  areas,
  todo,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  areas: Area[];
  todo?: Todo;
  submitLabel: string;
}) {
  const [tzOffset, setTzOffset] = useState(0);
  const [ownerIsMe, setOwnerIsMe] = useState(todo?.owner_is_me ?? true);

  useEffect(() => {
    setTzOffset(new Date().getTimezoneOffset());
  }, []);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="tz_offset" value={tzOffset} />

      <div>
        <label className={labelCls} htmlFor="title">
          Title *
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={todo?.title ?? ""}
          placeholder="e.g. Get sign-off from legal"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor="description">
          What has to be done
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={todo?.description ?? ""}
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="area_id">
            Area
          </label>
          <select
            id="area_id"
            name="area_id"
            defaultValue={todo?.area_id ?? ""}
            className={inputCls}
          >
            <option value="">No area</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="new_area">
            …or create a new area
          </label>
          <input
            id="new_area"
            name="new_area"
            placeholder="e.g. Work"
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="owner">
            Owner of next step
          </label>
          <input
            id="owner"
            name="owner"
            defaultValue={todo?.owner ?? ""}
            placeholder="e.g. Dana from finance"
            className={inputCls}
          />
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            name="owner_is_me"
            checked={ownerIsMe}
            onChange={(e) => setOwnerIsMe(e.target.checked)}
            className="h-4 w-4 accent-indigo-500"
          />
          That&apos;s me — I own the next step
        </label>
      </div>

      <div>
        <label className={labelCls} htmlFor="blockers">
          Current blockers
        </label>
        <textarea
          id="blockers"
          name="blockers"
          rows={2}
          defaultValue={todo?.blockers ?? ""}
          placeholder="What's in the way, if anything"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor="next_actions">
          Next action items
        </label>
        <textarea
          id="next_actions"
          name="next_actions"
          rows={2}
          defaultValue={todo?.next_actions ?? ""}
          placeholder="What needs to happen next"
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="next_check_at">
            Next check time
          </label>
          <input
            id="next_check_at"
            name="next_check_at"
            type="datetime-local"
            defaultValue={toLocalInputValue(todo?.next_check_at ?? null)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="escalate_at">
            Escalate if no response by
          </label>
          <input
            id="escalate_at"
            name="escalate_at"
            type="datetime-local"
            defaultValue={toLocalInputValue(todo?.escalate_at ?? null)}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="status">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={todo?.status ?? "open"}
          className={inputCls}
        >
          <option value="open">Open — I need to act</option>
          <option value="waiting">Waiting — on someone else</option>
          <option value="done">Done</option>
        </select>
      </div>

      <button
        type="submit"
        className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-500"
      >
        {submitLabel}
      </button>
    </form>
  );
}
