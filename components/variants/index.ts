import type { VariantId } from "@/lib/site";
import * as classic from "./classic";
import * as showcase from "./showcase";
import * as app from "./app";

/** Each layout exports the same set of views; pages pick one by URL. */
export const views: Record<VariantId, typeof classic> = { classic, showcase, app };
