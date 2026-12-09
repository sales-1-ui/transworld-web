import type { VariantId } from "@/lib/site";
import * as classic from "./classic-views";
import * as showcase from "./showcase-views";
import * as app from "./app-views";

/** Product and search views for each layout; safe to use in the browser. */
export const pageViews: Record<VariantId, Pick<typeof app, "ProductView" | "SearchView">> = { classic, showcase, app };
