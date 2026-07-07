import { updateTodo } from "@/app/actions";
import { TodoForm } from "@/components/TodoForm";
import { createClient } from "@/lib/supabase/server";
import type { Area, Todo } from "@/lib/types";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditTodoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: todo }, { data: areas }] = await Promise.all([
    supabase.from("todos").select("*").eq("id", id).single(),
    supabase.from("areas").select("*").order("sort_order").order("name"),
  ]);

  if (!todo) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-white">Edit to-do</h1>
      <TodoForm
        action={updateTodo.bind(null, id)}
        areas={(areas ?? []) as Area[]}
        todo={todo as Todo}
        submitLabel="Save changes"
      />
    </div>
  );
}
