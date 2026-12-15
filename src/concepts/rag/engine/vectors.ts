export interface Vec2 {
  x: number;
  y: number;
}

export interface SemanticDocPoint {
  id: string;
  label: string;
  cluster: 'Auth & Security' | 'Billing & Plans' | 'Database Ops' | 'HR Policies';
  snippet: string;
  vec: Vec2;
}

export interface ScoredDocPoint extends SemanticDocPoint {
  dot: number;
  magDoc: number;
  magQuery: number;
  cosine: number;
  angleDeg: number;
}

export function dotProduct(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function magnitude(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function cosineSimilarity(a: Vec2, b: Vec2): number {
  const denom = magnitude(a) * magnitude(b);
  if (denom === 0) return 0;
  const raw = dotProduct(a, b) / denom;
  return Math.max(-1, Math.min(1, raw));
}

export function angleDegrees(cosine: number): number {
  return (Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI;
}

export function rankByCosine(
  query: Vec2,
  docs: SemanticDocPoint[]
): ScoredDocPoint[] {
  const magQuery = magnitude(query);
  return docs
    .map((doc) => {
      const dot = dotProduct(query, doc.vec);
      const magDoc = magnitude(doc.vec);
      const cosine = cosineSimilarity(query, doc.vec);
      return {
        ...doc,
        dot,
        magDoc,
        magQuery,
        cosine,
        angleDeg: angleDegrees(cosine),
      };
    })
    .sort((a, b) => b.cosine - a.cosine);
}
