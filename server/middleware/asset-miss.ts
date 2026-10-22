/**
 * A missing static file must never fall through to the HTML app.
 * That HTML was being cached for a year, so the browser kept treating it
 * as a failed script.
 */
import { isStaticFilePath, missingFileResponse, responseLooksMissing } from "../missing-file.mjs";

interface AssetEvent {
  url: URL;
  req: { method?: string };
}

export default async function assetMissMiddleware(
  event: AssetEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const path = event.url.pathname;
  if (!isStaticFilePath(path)) return next();

  try {
    const result = await next();
    if (!responseLooksMissing(result)) return result;
    console.error("[lance] missing file:", path, result instanceof Response ? result.status : "no-response");
    return missingFileResponse(path);
  } catch (err) {
    console.error("[lance] file request failed:", path, err);
    return missingFileResponse(path);
  }
}
