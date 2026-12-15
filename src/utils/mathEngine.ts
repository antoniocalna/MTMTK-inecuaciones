import type {
  AnswerEvaluation,
  InequalityOp,
  IntervalPiece,
  SignTableData,
  SignTablePoint,
  SignTableRow,
} from '../types/inequalities';

const EPS = 1e-6;

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatNumber(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) {
    return n > 0 ? '+∞' : '-∞';
  }
  if (Math.abs(n) < EPS) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-5) {
    return String(Math.round(n));
  }
  // Check simple fractions with denominator up to 12
  for (let den = 2; den <= 12; den++) {
    const num = Math.round(n * den);
    if (Math.abs(n - num / den) < 1e-5) {
      const g = gcd(num, den);
      return `${num / g}/${den / g}`;
    }
  }
  return Number(n.toFixed(maxDecimals)).toString().replace('.', ',');
}

export function formatDecimalShort(n: number): string {
  if (!Number.isFinite(n)) return n > 0 ? '+∞' : '-∞';
  if (Math.abs(n) < EPS) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-5) return String(Math.round(n));
  return Number(n.toFixed(2)).toString();
}

export function formatFractionExact(num: number, den: number): string {
  if (den === 0) return '∄';
  if (num === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const absNum = Math.abs(Math.round(num));
  const absDen = Math.abs(Math.round(den));
  const g = gcd(absNum, absDen);
  const rn = (absNum / g) * sign;
  const rd = absDen / g;
  if (rd === 1) return String(rn);
  return `${rn}/${rd}`;
}

export function formatLinearExpr(a: number, b: number, variable = 'x'): string {
  const parts: string[] = [];
  if (Math.abs(a) > EPS) {
    if (a === 1) parts.push(variable);
    else if (a === -1) parts.push(`-${variable}`);
    else parts.push(`${formatDecimalShort(a)}${variable}`);
  }
  if (Math.abs(b) > EPS) {
    if (parts.length === 0) {
      parts.push(formatDecimalShort(b));
    } else if (b > 0) {
      parts.push(`+ ${formatDecimalShort(b)}`);
    } else {
      parts.push(`- ${formatDecimalShort(Math.abs(b))}`);
    }
  }
  if (parts.length === 0) return '0';
  return parts.join(' ');
}

export function formatQuadExpr(a: number, b: number, c: number): string {
  const parts: string[] = [];
  if (Math.abs(a) > EPS) {
    if (a === 1) parts.push('x²');
    else if (a === -1) parts.push('-x²');
    else parts.push(`${formatDecimalShort(a)}x²`);
  }
  if (Math.abs(b) > EPS) {
    if (parts.length === 0) {
      if (b === 1) parts.push('x');
      else if (b === -1) parts.push('-x');
      else parts.push(`${formatDecimalShort(b)}x`);
    } else {
      const sign = b > 0 ? '+' : '-';
      const absB = Math.abs(b);
      parts.push(`${sign} ${absB === 1 ? 'x' : `${formatDecimalShort(absB)}x`}`);
    }
  }
  if (Math.abs(c) > EPS) {
    if (parts.length === 0) {
      parts.push(formatDecimalShort(c));
    } else {
      parts.push(`${c > 0 ? '+' : '-'} ${formatDecimalShort(Math.abs(c))}`);
    }
  }
  if (parts.length === 0) return '0';
  return parts.join(' ');
}

export function flipOp(op: InequalityOp): InequalityOp {
  switch (op) {
    case '<':
      return '>';
    case '≤':
      return '≥';
    case '>':
      return '<';
    case '≥':
      return '≤';
  }
}

export function evalOp(lhs: number, op: InequalityOp, rhs: number): boolean {
  switch (op) {
    case '<':
      return lhs < rhs - EPS;
    case '≤':
      return lhs <= rhs + EPS;
    case '>':
      return lhs > rhs + EPS;
    case '≥':
      return lhs >= rhs - EPS;
  }
}

export function isStrictOp(op: InequalityOp): boolean {
  return op === '<' || op === '>';
}

/** Merge overlapping or touching intervals and remove empty pieces */
export function normalizeIntervals(pieces: IntervalPiece[]): IntervalPiece[] {
  const valid = pieces
    .filter((p) => {
      if (p.left > p.right + EPS) return false;
      if (Math.abs(p.left - p.right) <= EPS) {
        return p.leftClosed && p.rightClosed && Number.isFinite(p.left);
      }
      return true;
    })
    .map((p) => ({
      left: p.left,
      right: p.right,
      leftClosed: Number.isFinite(p.left) ? p.leftClosed : false,
      rightClosed: Number.isFinite(p.right) ? p.rightClosed : false,
    }));

  if (valid.length === 0) return [];

  valid.sort((a, b) => {
    if (a.left !== b.left) return a.left - b.left;
    if (a.leftClosed !== b.leftClosed) return a.leftClosed ? -1 : 1;
    return a.right - b.right;
  });

  const merged: IntervalPiece[] = [valid[0]];
  for (let i = 1; i < valid.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = valid[i];
    const overlaps =
      curr.left < prev.right - EPS ||
      (Math.abs(curr.left - prev.right) <= EPS && (prev.rightClosed || curr.leftClosed));

    if (overlaps) {
      if (curr.right > prev.right + EPS) {
        prev.right = curr.right;
        prev.rightClosed = curr.rightClosed;
      } else if (Math.abs(curr.right - prev.right) <= EPS) {
        prev.rightClosed = prev.rightClosed || curr.rightClosed;
      }
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

export function intersectIntervals(a: IntervalPiece[], b: IntervalPiece[]): IntervalPiece[] {
  const result: IntervalPiece[] = [];
  for (const p1 of a) {
    for (const p2 of b) {
      let left: number;
      let leftClosed: boolean;
      if (p1.left > p2.left + EPS) {
        left = p1.left;
        leftClosed = p1.leftClosed;
      } else if (p2.left > p1.left + EPS) {
        left = p2.left;
        leftClosed = p2.leftClosed;
      } else {
        left = p1.left;
        leftClosed = p1.leftClosed && p2.leftClosed;
      }

      let right: number;
      let rightClosed: boolean;
      if (p1.right < p2.right - EPS) {
        right = p1.right;
        rightClosed = p1.rightClosed;
      } else if (p2.right < p1.right - EPS) {
        right = p2.right;
        rightClosed = p2.rightClosed;
      } else {
        right = p1.right;
        rightClosed = p1.rightClosed && p2.rightClosed;
      }

      if (left < right - EPS || (Math.abs(left - right) <= EPS && leftClosed && rightClosed)) {
        result.push({ left, right, leftClosed, rightClosed });
      }
    }
  }
  return normalizeIntervals(result);
}

export function formatIntervals(pieces: IntervalPiece[]): string {
  const norm = normalizeIntervals(pieces);
  if (norm.length === 0) return '∅';
  if (
    norm.length === 1 &&
    norm[0].left === -Infinity &&
    norm[0].right === Infinity
  ) {
    return 'ℝ = (-∞, +∞)';
  }
  return norm
    .map((p) => {
      if (Number.isFinite(p.left) && Math.abs(p.left - p.right) <= EPS) {
        return `{${formatNumber(p.left)}}`;
      }
      const lBr = p.leftClosed ? '[' : '(';
      const rBr = p.rightClosed ? ']' : ')';
      const lVal = p.left === -Infinity ? '-∞' : formatNumber(p.left);
      const rVal = p.right === Infinity ? '+∞' : formatNumber(p.right);
      return `${lBr}${lVal}, ${rVal}${rBr}`;
    })
    .join(' ∪ ');
}

export function formatIntervalsCompact(pieces: IntervalPiece[]): string {
  const norm = normalizeIntervals(pieces);
  if (norm.length === 0) return '∅';
  if (norm.length === 1 && norm[0].left === -Infinity && norm[0].right === Infinity) {
    return 'ℝ';
  }
  return formatIntervals(norm);
}

/** Solve a*x + b (op) c */
export function solveLinearInequality(
  a: number,
  b: number,
  op: InequalityOp,
  c: number
): {
  intervals: IntervalPiece[];
  boundary: number | null;
  effectiveOp: InequalityOp;
  flipped: boolean;
  alwaysTrue: boolean;
  alwaysFalse: boolean;
  inequalityForm: string;
} {
  const rhs = c - b;
  if (Math.abs(a) < EPS) {
    const holds = evalOp(b, op, c);
    return {
      intervals: holds
        ? [{ left: -Infinity, right: Infinity, leftClosed: false, rightClosed: false }]
        : [],
      boundary: null,
      effectiveOp: op,
      flipped: false,
      alwaysTrue: holds,
      alwaysFalse: !holds,
      inequalityForm: holds ? '∀x ∈ ℝ' : 'Sin solución (∅)',
    };
  }

  const flipped = a < 0;
  const effOp = flipped ? flipOp(op) : op;
  const boundary = rhs / a;
  const closed = effOp === '≤' || effOp === '≥';

  const intervals: IntervalPiece[] =
    effOp === '<' || effOp === '≤'
      ? [{ left: -Infinity, right: boundary, leftClosed: false, rightClosed: closed }]
      : [{ left: boundary, right: Infinity, leftClosed: closed, rightClosed: false }];

  return {
    intervals: normalizeIntervals(intervals),
    boundary,
    effectiveOp: effOp,
    flipped,
    alwaysTrue: false,
    alwaysFalse: false,
    inequalityForm: `x ${effOp} ${formatNumber(boundary)}`,
  };
}

/** Solve a*x^2 + b*x + c (op) 0 */
export function solveQuadraticInequality(
  a: number,
  b: number,
  c: number,
  op: InequalityOp
): {
  intervals: IntervalPiece[];
  discriminant: number;
  roots: number[];
  vertex: { x: number; y: number } | null;
} {
  if (Math.abs(a) < EPS) {
    const lin = solveLinearInequality(b, c, op, 0);
    return {
      intervals: lin.intervals,
      discriminant: b * b,
      roots: lin.boundary !== null ? [lin.boundary] : [],
      vertex: null,
    };
  }

  const disc = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  const vertex = { x: vx, y: vy };

  const wantsPos = op === '>' || op === '≥';
  const inclusive = op === '≤' || op === '≥';

  if (disc < -EPS) {
    // Sign is always sign(a)
    const holds = a > 0 ? wantsPos : !wantsPos;
    return {
      intervals: holds
        ? [{ left: -Infinity, right: Infinity, leftClosed: false, rightClosed: false }]
        : [],
      discriminant: disc,
      roots: [],
      vertex,
    };
  }

  if (Math.abs(disc) <= EPS) {
    const r = -b / (2 * a);
    const sameSign = a > 0 ? wantsPos : !wantsPos;
    if (sameSign) {
      if (inclusive) {
        return {
          intervals: [{ left: -Infinity, right: Infinity, leftClosed: false, rightClosed: false }],
          discriminant: 0,
          roots: [r],
          vertex,
        };
      }
      return {
        intervals: normalizeIntervals([
          { left: -Infinity, right: r, leftClosed: false, rightClosed: false },
          { left: r, right: Infinity, leftClosed: false, rightClosed: false },
        ]),
        discriminant: 0,
        roots: [r],
        vertex,
      };
    } else {
      // Only holds at the root if inclusive
      return {
        intervals: inclusive
          ? [{ left: r, right: r, leftClosed: true, rightClosed: true }]
          : [],
        discriminant: 0,
        roots: [r],
        vertex,
      };
    }
  }

  const sqrtD = Math.sqrt(disc);
  const r1 = (-b - sqrtD) / (2 * a);
  const r2 = (-b + sqrtD) / (2 * a);
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);

  // Outside roots has sign(a); inside roots has -sign(a)
  const outsideHolds = a > 0 ? wantsPos : !wantsPos;

  const intervals: IntervalPiece[] = outsideHolds
    ? [
        { left: -Infinity, right: lo, leftClosed: false, rightClosed: inclusive },
        { left: hi, right: Infinity, leftClosed: inclusive, rightClosed: false },
      ]
    : [{ left: lo, right: hi, leftClosed: inclusive, rightClosed: inclusive }];

  return {
    intervals: normalizeIntervals(intervals),
    discriminant: disc,
    roots: [lo, hi],
    vertex,
  };
}

/** Solve (a*x + b) / (c*x + d) (op) 0 */
export function solveRationalInequality(
  a: number,
  b: number,
  c: number,
  d: number,
  op: InequalityOp
): {
  intervals: IntervalPiece[];
  zero: number | null;
  pole: number | null;
  criticalPoints: { value: number; kind: 'zero' | 'pole' | 'both' }[];
  signSegments: { left: number; right: number; numSign: '+' | '-' | '0'; denSign: '+' | '-' | '0'; quotSign: '+' | '-' | '0'; holds: boolean }[];
} {
  const zero = Math.abs(a) > EPS ? -b / a : null;
  const pole = Math.abs(c) > EPS ? -d / c : null;

  // Degenerate case: denominator is identically 0
  if (Math.abs(c) < EPS && Math.abs(d) < EPS) {
    return {
      intervals: [],
      zero: null,
      pole: null,
      criticalPoints: [],
      signSegments: [],
    };
  }

  const pts: { value: number; kind: 'zero' | 'pole' | 'both' }[] = [];
  if (zero !== null && pole !== null && Math.abs(zero - pole) < EPS) {
    pts.push({ value: pole, kind: 'both' });
  } else {
    if (zero !== null) pts.push({ value: zero, kind: 'zero' });
    if (pole !== null) pts.push({ value: pole, kind: 'pole' });
  }
  pts.sort((p1, p2) => p1.value - p2.value);

  const bounds = [-Infinity, ...pts.map((p) => p.value), Infinity];
  const inclusive = op === '≤' || op === '≥';
  const signSegments: {
    left: number;
    right: number;
    numSign: '+' | '-' | '0';
    denSign: '+' | '-' | '0';
    quotSign: '+' | '-' | '0';
    holds: boolean;
  }[] = [];

  const rawIntervals: IntervalPiece[] = [];

  for (let i = 0; i < bounds.length - 1; i++) {
    const l = bounds[i];
    const r = bounds[i + 1];
    let testX: number;
    if (l === -Infinity && r === Infinity) testX = 0;
    else if (l === -Infinity) testX = r - 1;
    else if (r === Infinity) testX = l + 1;
    else testX = (l + r) / 2;

    const nv = a * testX + b;
    const dv = c * testX + d;
    const qv = nv / dv;

    const numSign: '+' | '-' | '0' = Math.abs(nv) < EPS ? '0' : nv > 0 ? '+' : '-';
    const denSign: '+' | '-' | '0' = Math.abs(dv) < EPS ? '0' : dv > 0 ? '+' : '-';
    const quotSign: '+' | '-' | '0' = Math.abs(qv) < EPS ? '0' : qv > 0 ? '+' : '-';
    const holds = evalOp(qv, op, 0);

    signSegments.push({ left: l, right: r, numSign, denSign, quotSign, holds });

    if (holds) {
      const leftPt = pts.find((p) => Math.abs(p.value - l) < EPS);
      const rightPt = pts.find((p) => Math.abs(p.value - r) < EPS);
      // Poles can NEVER be included! Only pure zeros when inclusive.
      const leftClosed = Boolean(inclusive && leftPt && leftPt.kind === 'zero');
      const rightClosed = Boolean(inclusive && rightPt && rightPt.kind === 'zero');
      rawIntervals.push({ left: l, right: r, leftClosed, rightClosed });
    }
  }

  // Edge case: if numerator is identically 0 and op is <= or >=, everything except pole holds
  // Already handled above because evalOp(0, <=, 0) is true!
  // Edge case: isolated zero point when numerator = 0 holds (e.g. not applicable for linear/linear unless degenerate)
  if (inclusive && zero !== null && (pole === null || Math.abs(zero - pole) > EPS)) {
    rawIntervals.push({ left: zero, right: zero, leftClosed: true, rightClosed: true });
  }

  return {
    intervals: normalizeIntervals(rawIntervals),
    zero,
    pole,
    criticalPoints: pts,
    signSegments,
  };
}

/** 2D Half-plane clipping (Sutherland-Hodgman) for a*x + b*y <= c (or >=) */
export interface HalfPlane2D {
  a: number;
  b: number;
  op: InequalityOp;
  c: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export function clipPolygonByHalfPlane(poly: Point2D[], hp: HalfPlane2D): Point2D[] {
  if (poly.length === 0) return [];
  // Convert to standard form A*x + B*y <= C
  let A = hp.a;
  let B = hp.b;
  let C = hp.c;
  if (hp.op === '>' || hp.op === '≥') {
    A = -A;
    B = -B;
    C = -C;
  }

  const inside = (p: Point2D) => A * p.x + B * p.y <= C + EPS;
  const intersect = (p1: Point2D, p2: Point2D): Point2D => {
    const v1 = A * p1.x + B * p1.y - C;
    const v2 = A * p2.x + B * p2.y - C;
    const t = Math.abs(v1 - v2) < 1e-12 ? 0 : v1 / (v1 - v2);
    return {
      x: p1.x + t * (p2.x - p1.x),
      y: p1.y + t * (p2.y - p1.y),
    };
  };

  const out: Point2D[] = [];
  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const currIn = inside(curr);
    const prevIn = inside(prev);
    if (currIn) {
      if (!prevIn) out.push(intersect(prev, curr));
      out.push(curr);
    } else if (prevIn) {
      out.push(intersect(prev, curr));
    }
  }
  return out;
}

export function computeFeasibleRegion2D(
  constraints: HalfPlane2D[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): Point2D[] {
  let poly: Point2D[] = [
    { x: bounds.minX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.maxY },
    { x: bounds.minX, y: bounds.maxY },
  ];
  for (const c of constraints) {
    poly = clipPolygonByHalfPlane(poly, c);
  }
  return poly;
}

/** Parse a single number token including fractions like -3/2, +inf, -∞, decimals with . or , */
function parseMathNumber(raw: string): number | null {
  const s = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/∞/g, 'inf')
    .toLowerCase();

  if (s === 'inf' || s === '+inf' || s === '+infinity' || s === 'infinity') return Infinity;
  if (s === '-inf' || s === '-infinity') return -Infinity;

  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const n = Number(parts[0]);
    const d = Number(parts[1]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || Math.abs(d) < EPS) return null;
    return n / d;
  }

  const val = Number(s);
  return Number.isFinite(val) ? val : null;
}

/** Parse a user interval / inequality string into canonical IntervalPiece[] */
export function parseIntervalInput(raw: string): IntervalPiece[] | null {
  const cleaned = raw
    .trim()
    .replace(/−|–|—/g, '-')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/∞/g, 'inf')
    .replace(/∪/g, 'U')
    .replace(/\s+/g, ' ');

  if (!cleaned) return null;

  const lower = cleaned.toLowerCase().replace(/\s+/g, '');

  // Empty set
  if (
    lower === '∅' ||
    lower === '{}' ||
    lower === 'inc' ||
    lower === 'inc.' ||
    lower === 'incompatible' ||
    lower === 'vacio' ||
    lower === 'vacío' ||
    lower === 'sinsolucion' ||
    lower === 'sinsolución' ||
    lower === 'nohay' ||
    lower === 'ninguna'
  ) {
    return [];
  }

  // All real numbers
  if (
    lower === 'r' ||
    lower === 'ℝ' ||
    lower === 'todos' ||
    lower === 'todoslosreales' ||
    lower === 'reales' ||
    lower === '(-inf,inf)' ||
    lower === '(-inf,+inf)'
  ) {
    return [{ left: -Infinity, right: Infinity, leftClosed: false, rightClosed: false }];
  }

  // Check compound inequality form: a < x <= b
  const compoundMatch = cleaned.match(
    /^([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*(<|≤)\s*x\s*(<|≤)\s*([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)$/i
  );
  if (compoundMatch) {
    const l = parseMathNumber(compoundMatch[1]);
    const op1 = compoundMatch[2];
    const op2 = compoundMatch[3];
    const r = parseMathNumber(compoundMatch[4]);
    if (l === null || r === null) return null;
    return normalizeIntervals([
      { left: l, right: r, leftClosed: op1 === '≤', rightClosed: op2 === '≤' },
    ]);
  }

  // Check single inequality form: x <= 3, x > -2/3, 4 >= x, x = 2
  const singleRight = cleaned.match(/^x\s*(<|≤|>|≥|=)\s*([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)$/i);
  if (singleRight) {
    const op = singleRight[1];
    const val = parseMathNumber(singleRight[2]);
    if (val === null) return null;
    if (op === '=') {
      return [{ left: val, right: val, leftClosed: true, rightClosed: true }];
    }
    const closed = op === '≤' || op === '≥';
    if (op === '<' || op === '≤') {
      return [{ left: -Infinity, right: val, leftClosed: false, rightClosed: closed }];
    }
    return [{ left: val, right: Infinity, leftClosed: closed, rightClosed: false }];
  }

  const singleLeft = cleaned.match(/^([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*(<|≤|>|≥|=)\s*x$/i);
  if (singleLeft) {
    const val = parseMathNumber(singleLeft[1]);
    const op = singleLeft[2];
    if (val === null) return null;
    if (op === '=') {
      return [{ left: val, right: val, leftClosed: true, rightClosed: true }];
    }
    const flipped = flipOp(op as InequalityOp);
    const closed = flipped === '≤' || flipped === '≥';
    if (flipped === '<' || flipped === '≤') {
      return [{ left: -Infinity, right: val, leftClosed: false, rightClosed: closed }];
    }
    return [{ left: val, right: Infinity, leftClosed: closed, rightClosed: false }];
  }

  // Check R - {a} or R \ {a}
  const exceptMatch = cleaned.match(/^(?:r|ℝ)\s*[-\\]\s*\{\s*([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*\}$/i);
  if (exceptMatch) {
    const val = parseMathNumber(exceptMatch[1]);
    if (val === null) return null;
    return normalizeIntervals([
      { left: -Infinity, right: val, leftClosed: false, rightClosed: false },
      { left: val, right: Infinity, leftClosed: false, rightClosed: false },
    ]);
  }

  // Union of interval pieces: e.g. (-inf, -1) U [3, +inf) or {2}
  const tokens = cleaned
    .split(/\s*(?:U|u|o)\s*/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) return null;

  const parsedPieces: IntervalPiece[] = [];
  for (const token of tokens) {
    // Singleton {a}
    const singletonMatch = token.match(/^\{\s*([+-]?\d+(?:[.,]\d+)?(?:\/\d+)?)\s*\}$/);
    if (singletonMatch) {
      const val = parseMathNumber(singletonMatch[1]);
      if (val === null) return null;
      parsedPieces.push({ left: val, right: val, leftClosed: true, rightClosed: true });
      continue;
    }

    // Standard interval (a, b] or [a; b)
    const intMatch = token.match(/^([(\[])\s*([^,;]+)\s*[,;]\s*([^,;]+)\s*([)\]])$/);
    if (!intMatch) return null;
    const lBr = intMatch[1];
    const lVal = parseMathNumber(intMatch[2]);
    const rVal = parseMathNumber(intMatch[3]);
    const rBr = intMatch[4];
    if (lVal === null || rVal === null) return null;
    if (lVal > rVal + EPS) return null;

    parsedPieces.push({
      left: lVal,
      right: rVal,
      leftClosed: lBr === '[' && Number.isFinite(lVal),
      rightClosed: rBr === ']' && Number.isFinite(rVal),
    });
  }

  return normalizeIntervals(parsedPieces);
}

function intervalsEqual(a: IntervalPiece[], b: IntervalPiece[], ignoreClosure = false): boolean {
  const na = normalizeIntervals(a);
  const nb = normalizeIntervals(b);
  if (na.length !== nb.length) return false;
  for (let i = 0; i < na.length; i++) {
    const p1 = na[i];
    const p2 = nb[i];
    const leftSame =
      (p1.left === -Infinity && p2.left === -Infinity) ||
      (Number.isFinite(p1.left) && Number.isFinite(p2.left) && Math.abs(p1.left - p2.left) < 1e-3);
    const rightSame =
      (p1.right === Infinity && p2.right === Infinity) ||
      (Number.isFinite(p1.right) && Number.isFinite(p2.right) && Math.abs(p1.right - p2.right) < 1e-3);
    if (!leftSame || !rightSame) return false;
    if (!ignoreClosure) {
      if (p1.leftClosed !== p2.leftClosed || p1.rightClosed !== p2.rightClosed) return false;
    }
  }
  return true;
}

export function evaluateIntervalAnswer(
  userInput: string,
  expected: IntervalPiece[],
  excludedPoles?: number[]
): AnswerEvaluation {
  const parsed = parseIntervalInput(userInput);
  if (parsed === null) {
    return {
      isCorrect: false,
      diagnostic:
        'No se ha podido interpretar el formato. Usa notación de intervalo como (-∞, 3], [1, 5), (-∞, -2) ∪ [4, +∞), x ≤ 3, ∅ o ℝ.',
    };
  }

  const parsedDisplay = formatIntervalsCompact(parsed);

  if (intervalsEqual(parsed, expected, false)) {
    return { isCorrect: true, parsedDisplay };
  }

  // Diagnostic 1: Closed a pole of a rational function!
  if (excludedPoles && excludedPoles.length > 0) {
    for (const pole of excludedPoles) {
      const closedPole = parsed.some(
        (p) =>
          (Math.abs(p.left - pole) < 1e-3 && p.leftClosed) ||
          (Math.abs(p.right - pole) < 1e-3 && p.rightClosed)
      );
      if (closedPole) {
        return {
          isCorrect: false,
          parsedDisplay,
          diagnostic: `Cuidado: el valor x = ${formatNumber(pole)} anula el denominador, por lo que nunca puede incluirse en la solución (debe llevar paréntesis abierto).`,
        };
      }
    }
  }

  // Diagnostic 2: Right endpoints, wrong open/closed brackets
  if (intervalsEqual(parsed, expected, true)) {
    return {
      isCorrect: false,
      parsedDisplay,
      diagnostic:
        'Los extremos son correctos, pero revisa si deben ir abiertos ( ) o cerrados [ ] según el signo de desigualdad (<, >, ≤, ≥).',
    };
  }

  // Diagnostic 3: Inverted ray in a single-ray solution (classic negative division mistake)
  if (parsed.length === 1 && expected.length === 1) {
    const p = parsed[0];
    const e = expected[0];
    if (
      p.left === -Infinity &&
      e.right === Infinity &&
      Math.abs(p.right - e.left) < 1e-3
    ) {
      return {
        isCorrect: false,
        parsedDisplay,
        diagnostic:
          'El punto crítico es correcto, pero el sentido del intervalo está invertido. Recuerda girar el signo al dividir o multiplicar por un número negativo.',
      };
    }
    if (
      p.right === Infinity &&
      e.left === -Infinity &&
      Math.abs(p.left - e.right) < 1e-3
    ) {
      return {
        isCorrect: false,
        parsedDisplay,
        diagnostic:
          'El punto crítico es correcto, pero el sentido del intervalo está invertido. Revisa el signo al despejar x.',
      };
    }
  }

  return {
    isCorrect: false,
    parsedDisplay,
    diagnostic: 'La solución no coincide con el conjunto correcto. Revisa paso a paso el procedimiento debajo.',
  };
}

export function evaluateNumericAnswer(userInput: string, expected: number): AnswerEvaluation {
  // Allow user to type number with optional unit words e.g. "12 unidades" or "12,5"
  const match = userInput.trim().replace(',', '.').match(/[+-]?\d+(?:\.\d+)?(?:\/\d+)?/);
  if (!match) {
    return {
      isCorrect: false,
      diagnostic: 'Introduce un valor numérico válido (entero, decimal o fracción).',
    };
  }
  const val = parseMathNumber(match[0]);
  if (val === null) {
    return {
      isCorrect: false,
      diagnostic: 'Introduce un valor numérico válido.',
    };
  }
  const isCorrect = Math.abs(val - expected) < 1e-3;
  return {
    isCorrect,
    parsedDisplay: formatNumber(val),
    diagnostic: isCorrect
      ? undefined
      : `Tu resultado (${formatNumber(val)}) no coincide con el valor esperado. Revisa el planteamiento de la inecuación.`,
  };
}

/** Format a number using stacked vertical fraction notation `\frac{a}{b}` when fractional */
export function formatNumberLatex(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) {
    return n > 0 ? '+∞' : '-∞';
  }
  if (Math.abs(n) < EPS) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-5) {
    return String(Math.round(n));
  }
  for (let den = 2; den <= 12; den++) {
    const num = Math.round(n * den);
    if (Math.abs(n - num / den) < 1e-5) {
      const g = gcd(num, den);
      const rn = num / g;
      const rd = den / g;
      return rn < 0 ? `-\\frac{${Math.abs(rn)}}{${rd}}` : `\\frac{${rn}}{${rd}}`;
    }
  }
  return Number(n.toFixed(maxDecimals)).toString().replace('.', ',');
}

export function formatIntervalsLatex(pieces: IntervalPiece[]): string {
  const norm = normalizeIntervals(pieces);
  if (norm.length === 0) return '∅';
  if (norm.length === 1 && norm[0].left === -Infinity && norm[0].right === Infinity) {
    return 'ℝ';
  }
  return norm
    .map((p) => {
      if (Number.isFinite(p.left) && Math.abs(p.left - p.right) <= EPS) {
        return `{${formatNumberLatex(p.left)}}`;
      }
      const lBr = p.leftClosed ? '[' : '(';
      const rBr = p.rightClosed ? ']' : ')';
      const lVal = p.left === -Infinity ? '-∞' : formatNumberLatex(p.left);
      const rVal = p.right === Infinity ? '+∞' : formatNumberLatex(p.right);
      return `${lBr}${lVal}, ${rVal}${rBr}`;
    })
    .join(' ∪ ');
}

function formatRootFactor(r: number): string {
  if (Math.abs(r) < EPS) return 'x';
  if (r > 0) return `x - ${formatNumberLatex(r)}`;
  return `x + ${formatNumberLatex(Math.abs(r))}`;
}

/** Build live SignTableData for ax^2 + bx + c (op) 0 */
export function buildQuadraticSignTable(
  a: number,
  b: number,
  c: number,
  op: InequalityOp
): SignTableData {
  const sol = solveQuadraticInequality(a, b, c, op);
  const inclusive = op === '≤' || op === '≥';
  const exprLabel = formatQuadExpr(a, b, c);

  if (Math.abs(a) < EPS) {
    // Degenerate linear case
    const zero = Math.abs(b) > EPS ? -c / b : null;
    if (zero === null) {
      const sign: '+' | '-' | '0' = Math.abs(c) < EPS ? '0' : c > 0 ? '+' : '-';
      const holds = evalOp(c, op, 0);
      return {
        points: [],
        intervals: ['(-∞, +∞)'],
        rows: [{ label: exprLabel, signs: [sign], isResult: true }],
        validIntervals: holds ? [0] : [],
      };
    }
    const sLeft: '+' | '-' = b * (zero - 1) + c > 0 ? '+' : '-';
    const sRight: '+' | '-' = b * (zero + 1) + c > 0 ? '+' : '-';
    const valid: number[] = [];
    if (evalOp(b * (zero - 1) + c, op, 0)) valid.push(0);
    if (evalOp(b * (zero + 1) + c, op, 0)) valid.push(1);
    return {
      points: [{ value: formatNumberLatex(zero), kind: 'zero', included: inclusive }],
      intervals: [`(-∞, ${formatNumberLatex(zero)})`, `(${formatNumberLatex(zero)}, +∞)`],
      rows: [{ label: exprLabel, signs: [sLeft, sRight], pointMarks: ['0'], isResult: true }],
      validIntervals: valid,
    };
  }

  // Case 1: No real roots (discriminant < 0)
  if (sol.roots.length === 0) {
    const sign: '+' | '-' = a > 0 ? '+' : '-';
    const holds = evalOp(a, op, 0);
    return {
      points: [],
      intervals: ['(-∞, +∞)'],
      rows: [{ label: exprLabel, signs: [sign], isResult: true }],
      validIntervals: holds ? [0] : [],
    };
  }

  // Case 2: Double root (discriminant = 0)
  if (sol.roots.length === 1) {
    const r = sol.roots[0];
    const rStr = formatNumberLatex(r);
    const sign: '+' | '-' = a > 0 ? '+' : '-';
    const holdsSide = evalOp(a, op, 0);
    const rows: SignTableRow[] = [];
    if (a < 0) {
      rows.push({ label: `${formatDecimalShort(a)}`, signs: ['-', '-'], pointMarks: ['-'] });
    }
    rows.push({
      label: `(${formatRootFactor(r)})²`,
      signs: ['+', '+'],
      pointMarks: ['0'],
    });
    rows.push({
      label: exprLabel,
      signs: [sign, sign],
      pointMarks: ['0'],
      isResult: true,
    });
    return {
      points: [{ value: rStr, kind: 'zero', included: inclusive }],
      intervals: [`(-∞, ${rStr})`, `(${rStr}, +∞)`],
      rows,
      validIntervals: holdsSide ? [0, 1] : [],
    };
  }

  // Case 3: Two distinct real roots r1 < r2
  const [r1, r2] = sol.roots;
  const r1Str = formatNumberLatex(r1);
  const r2Str = formatNumberLatex(r2);
  const samples = [r1 - 1, (r1 + r2) / 2, r2 + 1];

  const rows: SignTableRow[] = [];
  if (a < 0) {
    rows.push({
      label: `${formatDecimalShort(a)}`,
      signs: ['-', '-', '-'],
      pointMarks: ['-', '-'],
    });
  }
  rows.push({
    label: formatRootFactor(r1),
    signs: ['-', '+', '+'],
    pointMarks: ['0', '+'],
  });
  rows.push({
    label: formatRootFactor(r2),
    signs: ['-', '-', '+'],
    pointMarks: ['-', '0'],
  });

  const prodSigns = samples.map((x) => (a * x * x + b * x + c > 0 ? '+' : '-')) as ('+' | '-')[];
  const validIntervals: number[] = [];
  samples.forEach((x, idx) => {
    if (evalOp(a * x * x + b * x + c, op, 0)) validIntervals.push(idx);
  });

  rows.push({
    label: exprLabel,
    signs: prodSigns,
    pointMarks: ['0', '0'],
    isResult: true,
  });

  return {
    points: [
      { value: r1Str, kind: 'zero', included: inclusive },
      { value: r2Str, kind: 'zero', included: inclusive },
    ],
    intervals: [`(-∞, ${r1Str})`, `(${r1Str}, ${r2Str})`, `(${r2Str}, +∞)`],
    rows,
    validIntervals,
  };
}

/** Build live SignTableData for (ax + b) / (cx + d) (op) 0 */
export function buildRationalSignTable(
  a: number,
  b: number,
  c: number,
  d: number,
  op: InequalityOp
): SignTableData {
  const sol = solveRationalInequality(a, b, c, d, op);
  const inclusive = op === '≤' || op === '≥';
  const numExpr = formatLinearExpr(a, b);
  const denExpr = formatLinearExpr(c, d);
  const fracExpr = `\\frac{${numExpr}}{${denExpr}}`;

  const points: SignTablePoint[] = sol.criticalPoints.map((pt) => ({
    value: formatNumberLatex(pt.value),
    kind: pt.kind,
    included: pt.kind === 'zero' && inclusive,
  }));

  const intervals = sol.signSegments.map((seg) => {
    const l = seg.left === -Infinity ? '-∞' : formatNumberLatex(seg.left);
    const r = seg.right === Infinity ? '+∞' : formatNumberLatex(seg.right);
    return `(${l}, ${r})`;
  });

  const numPointMarks = sol.criticalPoints.map((pt) => {
    const v = a * pt.value + b;
    if (Math.abs(v) < EPS) return '0';
    return v > 0 ? '+' : '-';
  });
  const denPointMarks = sol.criticalPoints.map((pt) => {
    const v = c * pt.value + d;
    if (Math.abs(v) < EPS) return '0';
    return v > 0 ? '+' : '-';
  });
  const quotPointMarks = sol.criticalPoints.map((pt) =>
    pt.kind === 'pole' || pt.kind === 'both' ? '∄' : '0'
  );

  const validIntervals: number[] = [];
  sol.signSegments.forEach((seg, idx) => {
    if (seg.holds) validIntervals.push(idx);
  });

  return {
    points,
    intervals,
    rows: [
      {
        label: numExpr,
        signs: sol.signSegments.map((s) => s.numSign),
        pointMarks: numPointMarks,
      },
      {
        label: denExpr,
        signs: sol.signSegments.map((s) => s.denSign),
        pointMarks: denPointMarks,
      },
      {
        label: fracExpr,
        signs: sol.signSegments.map((s) => s.quotSign),
        pointMarks: quotPointMarks,
        isResult: true,
      },
    ],
    validIntervals,
  };
}

