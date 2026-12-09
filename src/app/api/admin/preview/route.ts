import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

/** ?path=/en/about turns on preview of the draft for this browser; ?off=1 turns it off. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const mode = await draftMode();
  if (params.has("off")) {
    mode.disable();
    redirect("/admin");
  }
  if (!(await getSession())) redirect("/admin/login");
  const path = params.get("path") ?? "/en";
  mode.enable();
  // Only same-site paths, never "//other-site".
  redirect(path.startsWith("/") && !path.startsWith("//") ? path : "/en");
}
