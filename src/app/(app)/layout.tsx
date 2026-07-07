import { signOut } from "@/app/actions";
import Link from "next/link";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center gap-5 px-4 py-3">
          <Link href="/" className="font-semibold text-white">
            Loops<span className="text-indigo-400">.</span>
          </Link>
          <Link href="/" className="text-sm text-zinc-300 hover:text-white">
            Dashboard
          </Link>
          <Link
            href="/todos"
            className="text-sm text-zinc-300 hover:text-white"
          >
            All items
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/todos/new"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              + New to-do
            </Link>
            <form action={signOut}>
              <button className="text-sm text-zinc-400 hover:text-white">
                Sign out
              </button>
            </form>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
