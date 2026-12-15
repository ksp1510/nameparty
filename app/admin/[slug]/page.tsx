import Link from "next/link";
import { getAdminData } from "./actions";
import CountdownProgress from "@/app/components/CountdownProgress";
import AutoRefreshOnExpire from "@/app/components/AutoRefreshOnExpire";
import Card from "@/app/components/ui/Card";
import CloseButton from "./ui";

const GENDER_LABELS: Record<string, string> = {
  neutral: "Neutral",
  boy: "Boy",
  girl: "Girl",
  prefer_not: "Prefer not to say",
};

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const { slug } = await params;
  const { key } = await searchParams;

  let data;
  try {
    data = await getAdminData(slug, key || "");
  } catch (err) {
    return (
      <main className="mx-auto max-w-2xl p-6 space-y-4">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {err instanceof Error ? err.message : "Something went wrong."}
        </div>
        <p className="text-sm text-muted">
          Open the admin link you got when you created the event. <Link href="/" className="underline">Home</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{data.title}</h1>
          <p className="mt-2 text-sm text-muted">
            {data.totalSubmissions} {data.totalSubmissions === 1 ? "suggestion" : "suggestions"} ·{" "}
            {data.is_open ? "Submissions are open" : "Submissions are closed"}
          </p>
        </div>
        <CloseButton slug={slug} adminKey={key || ""} isOpen={data.is_open} />
      </div>

      {data.close_at && data.is_open && (
        <div className="space-y-2">
          <CountdownProgress label="Auto-closes in" closeAtIso={data.close_at} closeMinutes={data.close_minutes} />
          <AutoRefreshOnExpire closeAtIso={data.close_at} />
        </div>
      )}

      <Card>
        {data.items.length === 0 ? (
          <p className="text-sm text-muted">No names yet. Share the guest link to start collecting.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-black/10">
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Count</th>
                  <th className="py-2 pr-4 font-medium">Gender tags</th>
                  <th className="py-2 font-medium">Guests</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.baby_name_norm} className="border-b border-black/5 last:border-0">
                    <td className="py-2 pr-4 font-semibold">{row.baby_name}</td>
                    <td className="py-2 pr-4 tabular-nums">{row.count}</td>
                    <td className="py-2 pr-4">{row.genders.map((g) => GENDER_LABELS[g] ?? g).join(", ") || "—"}</td>
                    <td className="py-2">{row.guests.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </main>
  );
}
