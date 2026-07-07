"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

/**
 * datetime-local inputs carry no timezone. The form includes a hidden
 * tz_offset field (minutes, from Date.getTimezoneOffset()) so we can
 * convert the user's local wall-clock time to a real UTC instant.
 */
function parseLocalDatetime(
  value: FormDataEntryValue | null,
  tzOffsetMinutes: number
): string | null {
  if (!value || typeof value !== "string" || value.trim() === "") return null;
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  const utcMs = Date.UTC(y, mo - 1, d, h, mi) + tzOffsetMinutes * 60_000;
  return new Date(utcMs).toISOString();
}

function todoFieldsFromForm(formData: FormData) {
  const tzOffset = Number(formData.get("tz_offset") ?? 0);
  const str = (name: string) => {
    const v = formData.get(name);
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };
  return {
    title: (formData.get("title") as string).trim(),
    description: str("description"),
    owner: str("owner"),
    owner_is_me: formData.get("owner_is_me") === "on",
    blockers: str("blockers"),
    next_actions: str("next_actions"),
    next_check_at: parseLocalDatetime(formData.get("next_check_at"), tzOffset),
    escalate_at: parseLocalDatetime(formData.get("escalate_at"), tzOffset),
    status: (str("status") ?? "open") as "open" | "waiting" | "done",
  };
}

/** Resolve the area: an existing id, a new free-form name, or none. */
async function resolveAreaId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  formData: FormData
): Promise<string | null> {
  const newArea = formData.get("new_area");
  if (typeof newArea === "string" && newArea.trim() !== "") {
    const { data, error } = await supabase
      .from("areas")
      .upsert(
        { user_id: userId, name: newArea.trim() },
        { onConflict: "user_id,name" }
      )
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return data.id;
  }
  const areaId = formData.get("area_id");
  return typeof areaId === "string" && areaId !== "" ? areaId : null;
}

export async function createTodo(formData: FormData) {
  const { supabase, user } = await requireUser();
  const area_id = await resolveAreaId(supabase, user.id, formData);
  const { error } = await supabase.from("todos").insert({
    ...todoFieldsFromForm(formData),
    area_id,
    user_id: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateTodo(id: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const area_id = await resolveAreaId(supabase, user.id, formData);
  const { error } = await supabase
    .from("todos")
    .update({ ...todoFieldsFromForm(formData), area_id })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function setTodoStatus(id: string, status: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("todos")
    .update({ status })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function deleteTodo(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("todos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
