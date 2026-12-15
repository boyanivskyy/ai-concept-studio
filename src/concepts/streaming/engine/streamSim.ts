export interface PartialIncidentCard {
  service?: string;
  severity?: string;
  errorRatePct?: number;
  summary?: string;
  recommendedAction?: string;
  isValidStrictJson: boolean;
  hydratedFields: number;
}

/**
 * Lightweight progressive partial-JSON extractor for educational simulation.
 * Demonstrates how streaming UI libraries (e.g. Vercel AI SDK `streamObject`)
 * hydrate typed React props before the closing `}` arrives.
 */
export function parsePartialIncidentJson(raw: string): PartialIncidentCard {
  let isValidStrictJson = false;
  try {
    JSON.parse(raw);
    isValidStrictJson = true;
  } catch {
    isValidStrictJson = false;
  }

  const extractString = (key: string): string | undefined => {
    const complete = raw.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)"`));
    if (complete) return complete[1];
    // Partial in-flight string value (opening quote arrived, closing quote hasn't)
    const partial = raw.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)$`));
    if (partial && partial[1].length > 0) return partial[1];
    return undefined;
  };

  const extractNumber = (key: string): number | undefined => {
    const m = raw.match(new RegExp(`"${key}"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)`));
    return m ? Number(m[1]) : undefined;
  };

  const service = extractString('service');
  const severity = extractString('severity');
  const errorRatePct = extractNumber('errorRatePct');
  const summary = extractString('summary');
  const recommendedAction = extractString('recommendedAction');

  const hydratedFields = [
    service,
    severity,
    errorRatePct,
    summary,
    recommendedAction,
  ].filter((v) => v !== undefined).length;

  return {
    service,
    severity,
    errorRatePct,
    summary,
    recommendedAction,
    isValidStrictJson,
    hydratedFields,
  };
}

export interface StreamRaceMetrics {
  blockingTotalMs: number;
  streamingTtftMs: number;
  streamingTotalMs: number;
  perceivedSpeedupX: number;
}

export function computeStreamRace(
  ttftMs: number,
  outputTokens: number,
  tps: number
): StreamRaceMetrics {
  const decodeMs = Math.round((outputTokens / Math.max(1, tps)) * 1000);
  const totalMs = ttftMs + decodeMs;
  const perceivedSpeedupX = Number((totalMs / Math.max(1, ttftMs)).toFixed(1));
  return {
    blockingTotalMs: totalMs,
    streamingTtftMs: ttftMs,
    streamingTotalMs: totalMs,
    perceivedSpeedupX,
  };
}
