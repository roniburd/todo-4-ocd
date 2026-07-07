export type Area = {
  id: string;
  name: string;
  sort_order: number;
};

export type TodoStatus = "open" | "waiting" | "done";

export type Todo = {
  id: string;
  area_id: string | null;
  title: string;
  description: string | null;
  owner: string | null;
  owner_is_me: boolean;
  blockers: string | null;
  next_actions: string | null;
  next_check_at: string | null;
  escalate_at: string | null;
  status: TodoStatus;
  created_at: string;
  updated_at: string;
};

export function isEscalated(t: Todo, now = new Date()): boolean {
  return (
    t.status !== "done" && !!t.escalate_at && new Date(t.escalate_at) <= now
  );
}

export function isDueForCheck(t: Todo, now = new Date()): boolean {
  return (
    t.status !== "done" && !!t.next_check_at && new Date(t.next_check_at) <= now
  );
}
