import { createTodo } from "@/app/actions";
import { TodoForm } from "@/components/TodoForm";
import { createClient } from "@/lib/supabase/server";
import type { Area } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewTodoPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("areas")
    .select("*")
    .order("sort_order")
    .order("name");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-white">New to-do</h1>
      <TodoForm
        action={createTodo}
        areas={(data ?? []) as Area[]}
        submitLabel="Create to-do"
      />
    </div>
  );
}
