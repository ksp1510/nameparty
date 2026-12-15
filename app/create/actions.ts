"use server";

import crypto from "crypto";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { hashAdminKey, secretEquals } from "@/lib/adminKey";
import { randomSlug } from "@/lib/slug";

/** Back to the form with a message the page shows (instead of an error page). */
function backWithError(message: string, title: string): never {
  redirect(`/create?error=${encodeURIComponent(message)}&title=${encodeURIComponent(title)}`);
}

export async function createEvent(formData: FormData): Promise<void> {
  const password = String(formData.get("password") || "");
  const title = String(formData.get("title") || "").trim();
  if (!process.env.CREATE_EVENT_PASSWORD || !secretEquals(password, process.env.CREATE_EVENT_PASSWORD)) {
    backWithError("That create password is wrong.", title);
  }

  if (title.length < 3) backWithError("The title needs at least 3 characters.", title);

  const slug = randomSlug(8);
  const adminKey = crypto.randomBytes(24).toString("base64url");
  const admin_key_hash = hashAdminKey(adminKey);

  const closeMinutesRaw = String(formData.get("close_minutes") || "").trim();
  const closeMinutes = closeMinutesRaw ? Number(closeMinutesRaw) : null;

  if (closeMinutes !== null && (!Number.isFinite(closeMinutes) || closeMinutes < 1 || closeMinutes > 1440)) {
    backWithError("Auto-close must be between 1 and 1440 minutes.", title);
  }

  const close_at = closeMinutes ? new Date(Date.now() + closeMinutes * 60_000).toISOString() : null;


  const { data, error } = await supabaseAdmin
    .from("events")
    .insert({ slug, title, admin_key_hash, close_at, close_minutes: closeMinutes })
    .select("slug,title")
    .single();

  if (error) throw new Error(error.message);

  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const guestUrl = `${base}/e/${data.slug}`;
  const adminUrl = `${base}/admin/${data.slug}?key=${adminKey}`;

  redirect(
    `/create/success?title=${encodeURIComponent(data.title)}&guest=${encodeURIComponent(
      guestUrl
    )}&admin=${encodeURIComponent(adminUrl)}`
  );
}
