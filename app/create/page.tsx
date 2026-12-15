import Link from "next/link";
import Button from "@/app/components/ui/Button";
import Card from "@/app/components/ui/Card";
import Input from "@/app/components/ui/Input";
import { createEvent } from "./actions";

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; title?: string }>;
}) {
  const { error, title } = await searchParams;

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <div>
        <Link href="/" className="text-sm text-muted hover:underline">
          ← NameParty
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Create Event</h1>
        <p className="mt-2 text-sm text-muted">
          You&apos;ll get a guest link to share and a private admin link. Save the admin link: it can&apos;t be shown again.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      <Card>
        {/* autoComplete stops browsers filling a saved login into the title and password */}
        <form action={createEvent} className="grid gap-4" autoComplete="off">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Event title</span>
            <Input name="title" defaultValue={title} placeholder="Baby Shower Name Suggestions" required minLength={3} autoComplete="off" />
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Create password</span>
            <Input name="password" type="password" required autoComplete="new-password" />
            <span className="text-xs text-muted">The password set in CREATE_EVENT_PASSWORD.</span>
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-medium">
              Auto-close after (minutes) <span className="font-normal text-muted">optional</span>
            </span>
            <Input name="close_minutes" type="number" min={1} max={1440} placeholder="e.g. 120" />
          </label>

          <Button type="submit">Create</Button>
        </form>
      </Card>
    </main>
  );
}
