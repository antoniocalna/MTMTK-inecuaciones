export type TopicId =
  | 'primer-grado'
  | 'segundo-grado'
  | 'fracciones'
  | 'dominios'
  | 'sistemas'
  | 'problemas';

export type InequalityOp = '<' | '≤' | '>' | '≥';

export type Difficulty = 'basico' | 'intermedio' | 'avanzado';

export interface IntervalPiece {
  left: number; // -Infinity allowed
  right: number; // Infinity allowed
  leftClosed: boolean;
  rightClosed: boolean;
}

export interface SignTablePoint {
  /** Mathematical value string (supports \frac{a}{b}) */
  value: string;
  /** Whether this point is a numerator zero, denominator pole, or included root */
  kind: 'zero' | 'pole' | 'both';
  /** Whether this critical point belongs to the final solution */
  included: boolean;
}

export interface SignTableRow {
  /** Factor expression (supports \frac{a}{b}) */
  label: string;
  /** Sign in each interval between critical points: '+', '-', '0' */
  signs: ('+' | '-' | '0')[];
  /** Optional marker at each critical point column: '0', '∄', '+', '-' */
  pointMarks?: string[];
  /** Highlight this row as the final combined expression */
  isResult?: boolean;
}

export interface SignTableData {
  /** Critical points ordered ascending */
  points: SignTablePoint[];
  /** Interval labels between points (length = points.length + 1) */
  intervals: string[];
  /** Factor rows + final result row */
  rows: SignTableRow[];
  /** Indices of intervals (0..intervals.length-1) that satisfy the inequality */
  validIntervals: number[];
}

export interface WorkedExample {
  id: string;
  title: string;
  statement: string;
  steps: {
    label: string;
    math: string;
    note?: string;
  }[];
  finalAnswer: string;
  intervals?: IntervalPiece[];
  excludedPoles?: number[];
  signTable?: SignTableData;
}

export interface Exercise {
  id: string;
  topic: TopicId;
  difficulty: Difficulty;
  /** Optional concise subcategory label (e.g., "Una incógnita", "Dos incógnitas", "Con cuadráticas") */
  subcategory?: string;
  prompt: string;
  expression?: string;
  answerType: 'interval' | 'number' | 'choice';
  /** Canonical interval representation for interval-type questions */
  expectedIntervals?: IntervalPiece[];
  /** Canonical display of the expected answer (supports \frac{a}{b}) */
  expectedDisplay: string;
  /** For numeric-type answers */
  expectedNumber?: number;
  expectedUnit?: string;
  /** For choice-type questions */
  choices?: { id: string; label: string }[];
  correctChoiceId?: string;
  placeholder?: string;
  hint: string;
  /** Optional pole values that must NEVER be closed, for targeted feedback */
  excludedPoles?: number[];
  resolutionSteps: {
    label: string;
    math: string;
  }[];
  /** Optional sign table rendered inside resolution feedback */
  signTable?: SignTableData;
  /** Optional intervals to render on a mini number line in feedback */
  visualIntervals?: IntervalPiece[];
}

export interface TopicTheory {
  id: TopicId;
  shortLabel: string;
  title: string;
  subtitle: string;
  overview: string;
  keyRuleTitle: string;
  keyRuleBody: string;
  methodSteps: string[];
  examples: WorkedExample[];
}

export interface AnswerEvaluation {
  isCorrect: boolean;
  diagnostic?: string;
  parsedDisplay?: string;
}
