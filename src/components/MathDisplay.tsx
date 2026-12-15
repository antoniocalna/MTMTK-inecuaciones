import React from 'react';

interface MathDisplayProps {
  expr: string;
  className?: string;
  /** Compact mode for smaller labels inside tables or tight badges */
  compact?: boolean;
}

/**
 * Extracts a brace-delimited group `{...}` starting at `startIndex`.
 * Returns the inner content and the index immediately after the closing `}`.
 */
function readBraceGroup(str: string, startIndex: number): { content: string; nextIndex: number } | null {
  if (str[startIndex] !== '{') return null;
  let depth = 0;
  for (let i = startIndex; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: str.slice(startIndex + 1, i), nextIndex: i + 1 };
      }
    }
  }
  return null;
}

/**
 * Parses a mathematical string containing `\frac{num}{den}` and `\sqrt{body}`
 * (including nested combinations) into crisp React elements with vertically stacked fractions.
 */
function renderMathNodes(input: string, keyPrefix: string, compact: boolean): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let textBuf = '';
  let tokenIdx = 0;

  const flushText = () => {
    if (textBuf) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>{textBuf}</React.Fragment>);
      textBuf = '';
    }
  };

  while (i < input.length) {
    if (input.startsWith('\\frac{', i)) {
      const numGroup = readBraceGroup(input, i + 5);
      if (numGroup && input[numGroup.nextIndex] === '{') {
        const denGroup = readBraceGroup(input, numGroup.nextIndex);
        if (denGroup) {
          flushText();
          const k = `${keyPrefix}-f-${tokenIdx++}`;
          nodes.push(
            <span
              key={k}
              className={`inline-flex flex-col items-center justify-center align-middle mx-0.5 leading-tight ${
                compact ? 'text-[0.86em]' : 'text-[0.92em]'
              }`}
            >
              <span className="px-1.5 pb-[2px] border-b border-current text-center whitespace-nowrap">
                {renderMathNodes(numGroup.content, `${k}-n`, true)}
              </span>
              <span className="px-1.5 pt-[2px] text-center whitespace-nowrap">
                {renderMathNodes(denGroup.content, `${k}-d`, true)}
              </span>
            </span>
          );
          i = denGroup.nextIndex;
          continue;
        }
      }
    }

    if (input.startsWith('\\sqrt{', i)) {
      const bodyGroup = readBraceGroup(input, i + 5);
      if (bodyGroup) {
        flushText();
        const k = `${keyPrefix}-s-${tokenIdx++}`;
        nodes.push(
          <span key={k} className="inline-flex items-stretch align-middle mx-0.5">
            <span
              aria-hidden="true"
              className="select-none font-normal leading-none self-stretch flex items-center text-[1.15em] pr-[1px]"
            >
              √
            </span>
            <span className="border-t border-current pt-[2px] px-1 inline-flex items-center">
              {renderMathNodes(bodyGroup.content, `${k}-b`, compact)}
            </span>
          </span>
        );
        i = bodyGroup.nextIndex;
        continue;
      }
    }

    textBuf += input[i];
    i++;
  }

  flushText();
  return nodes;
}

export function MathDisplay({ expr, className = '', compact = false }: MathDisplayProps) {
  return (
    <span className={`font-mono-math inline-flex flex-wrap items-center gap-y-1 ${className}`}>
      {renderMathNodes(expr, 'm', compact)}
    </span>
  );
}
