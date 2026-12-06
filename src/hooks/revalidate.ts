import { revalidatePath } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";

/**
 * Pages are statically generated. Any content change re-validates the whole
 * site: it is small, and blocks pull data from several collections
 * (a project edit changes the home page, the work index and the case study).
 *
 * Outside a Next.js request (the seed script, migrations) there is nothing to
 * revalidate, so the call is skipped.
 */
function revalidateSite(req: PayloadRequest) {
  if (req.context?.disableRevalidate) return;
  try {
    revalidatePath("/", "layout");
    req.payload.logger.info("Revalidated site after content change");
  } catch {
    // Not running inside Next.js (e.g. `npm run seed`).
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req);
  return doc;
};

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateSite(req);
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req);
  return doc;
};

export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
};
