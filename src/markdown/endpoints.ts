import type { Endpoint, PayloadRequest } from "payload";
import { exportMarkdown, importMarkdown, MarkdownError } from "./service";

/**
 * GET  /api/md/export?collection=projects&id=…   -> the document as a .md download
 * POST /api/md/import  { markdown, collection?, id?, publish? }
 *      -> creates or updates the document (a draft unless publish) and lists its image slots
 *
 * Both need a signed-in CMS user and run with that user's access rights.
 */

const fail = (error: unknown) => {
  if (error instanceof MarkdownError) return Response.json({ error: error.message }, { status: 400 });
  // Payload's own errors (validation 400, forbidden 403, not found 404) carry a readable message.
  const status = (error as { status?: number }).status;
  if (status && status >= 400 && status < 500) {
    return Response.json({ error: (error as Error).message }, { status });
  }
  console.error(error);
  return Response.json({ error: "Something went wrong reading that file. Check the server log." }, { status: 500 });
};

const signedIn = (req: PayloadRequest) =>
  req.user ? null : Response.json({ error: "Sign in to the CMS first." }, { status: 401 });

export const markdownEndpoints: Endpoint[] = [
  {
    path: "/md/export",
    method: "get",
    handler: async (req) => {
      const denied = signedIn(req);
      if (denied) return denied;
      const collection = req.searchParams.get("collection") ?? "";
      const id = req.searchParams.get("id") ?? "";
      if (!collection || !id) return Response.json({ error: "Pass collection and id." }, { status: 400 });
      try {
        const { filename, markdown } = await exportMarkdown({ payload: req.payload, collection, id, req });
        return new Response(markdown, {
          headers: {
            "content-type": "text/markdown; charset=utf-8",
            "content-disposition": `attachment; filename="${filename.replace(/[^\w.-]/g, "-")}"`,
            "cache-control": "no-store",
          },
        });
      } catch (error) {
        return fail(error);
      }
    },
  },
  {
    path: "/md/import",
    method: "post",
    handler: async (req) => {
      const denied = signedIn(req);
      if (denied) return denied;
      let body: { markdown?: unknown; collection?: unknown; id?: unknown; publish?: unknown };
      try {
        body = (await req.json?.()) ?? {};
      } catch {
        return Response.json({ error: "Send JSON: { markdown, collection?, id? }." }, { status: 400 });
      }
      if (typeof body.markdown !== "string") return Response.json({ error: "No markdown in the request." }, { status: 400 });
      if (body.markdown.length > 500_000) return Response.json({ error: "That file is too large (500 KB max)." }, { status: 413 });
      try {
        const result = await importMarkdown({
          payload: req.payload,
          markdown: body.markdown,
          collection: typeof body.collection === "string" ? body.collection : null,
          id: typeof body.id === "string" ? body.id : null,
          publish: body.publish === true,
          req,
        });
        return Response.json(result);
      } catch (error) {
        return fail(error);
      }
    },
  },
];
