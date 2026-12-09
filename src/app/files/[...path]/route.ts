import { get } from "@vercel/blob";
import { isUploadName, storageConfigured } from "@/lib/cms";

/** Serves files uploaded in the website editor from the private Blob store. Add ?download=1 to save instead of view. */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const name = path.length === 1 ? decodeURIComponent(path[0]!) : "";
  if (!storageConfigured() || !isUploadName(name)) {
    return new Response("Not found", { status: 404 });
  }
  const pathname = `uploads/${name}`;
  const result = await get(pathname, { access: "private" });
  if (!result || result.statusCode !== 200) return new Response("Not found", { status: 404 });
  // Only types the browser renders safely open in the tab; anything else downloads.
  const viewable = /^(application\/pdf|image\/(png|jpeg|webp|gif))$/.test(result.blob.contentType);
  const download = !viewable || new URL(request.url).searchParams.has("download");
  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType,
      "Content-Length": String(result.blob.size),
      // Short cache so a file the school deletes stops being served within the hour.
      "Cache-Control": "public, max-age=3600",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
