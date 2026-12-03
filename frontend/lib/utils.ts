export const getLanguageFromFileName = (fileName: string): string => {
  const ext = fileName.split(".").pop()?.toLowerCase();
  const languageMap: Record<string, string> = {
    js: "javascript",
    py: "python",
    java: "java",
    cpp: "cpp",
  };
  return languageMap[ext || ""] || "javascript";
};

export const getExtensionFromLanguage = (language: string): string => {
  const extensionMap: Record<string, string> = {
    JavaScript: "js",
    Python: "py",
    Java: "java",
    "C++": "cpp",
  };
  return extensionMap[language] || "js";
};

export const convertDoubleArray = (input: string) => {
  try {
    const parsed = JSON.parse(input);
    if (
      Array.isArray(parsed) &&
      parsed.length === 1 &&
      Array.isArray(parsed[0])
    ) {
      return JSON.stringify(parsed[0]);
    }
    return input; // 変換できない場合は元の文字列を返す
  } catch (e) {
    console.error(e);
    return input;
  }
};

export const extractInputFromOCR = (text: string): string => {
  // 単一の数値かチェック
  const trimmedText = text.trim();
  if (!isNaN(Number(trimmedText)) && trimmedText !== "") {
    return trimmedText; // 単一の数値の場合はそのまま返す
  }

  // 括弧で囲まれた文字列をすべて抽出（ネストは含めない）
  const matches = [...text.matchAll(/[\(\[\<\{][^()\[\]<>{}]*[\)\]\>\}]/g)];

  const resultArrays: string[][] = [];

  matches.forEach((match) => {
    const content = match[0];
    const normalized = content.replace(/[()<>{}]/g, (ch) =>
      ch === "(" || ch === "<" || ch === "{" ? "[" : "]"
    );

    // 中身の数値部分だけ取り出して配列に
    const numbers = normalized
      .replace(/[\[\]]/g, "")
      .split(",")
      .map((n) => n.trim())
      .filter((n) => n !== "");

    // 配列を1次元 or 2次元として追加
    if (numbers.length > 0) {
      resultArrays.push(numbers);
    }
  });

  // 1次元ならフラットに戻す
  const flat = resultArrays.flat();

  const isFlat = resultArrays.length === 1;

  return isFlat
    ? `[${flat.join(", ")}]` // 1次元
    : `[${resultArrays.map((arr) => `[${arr.join(", ")}]`).join(", ")}]`; // 2次元
};

const levenshteinDistance = (str1: string, str2: string) => {
  const d: number[][] = [];
  for (let r = 0; r <= str1.length; r++) {
    d[r] = [r];
  }
  for (let c = 0; c <= str2.length; c++) {
    d[0][c] = c;
  }
  for (let r = 1; r <= str1.length; r++) {
    for (let c = 1; c <= str2.length; c++) {
      const cost = str1.charCodeAt(r - 1) == str2.charCodeAt(c - 1) ? 0 : 1;
      d[r][c] = Math.min(
        d[r - 1][c] + 1,
        d[r][c - 1] + 1,
        d[r - 1][c - 1] + cost
      );
    }
  }
  return d[str1.length][str2.length];
};

export const calculateCombinedCoordinates = (
  symbols: Array<{ x1: number; y1: number; x2: number; y2: number }>
) => {
  if (symbols.length === 0) {
    return { x1: 0, y1: 0, x2: 0, y2: 0 };
  }

  if (symbols.length === 1) {
    return symbols[0];
  }

  // 複数のsymbolの座標を結合
  const x1 = Math.min(...symbols.map((s) => s.x1));
  const y1 = Math.min(...symbols.map((s) => s.y1));
  const x2 = Math.max(...symbols.map((s) => s.x2));
  const y2 = Math.max(...symbols.map((s) => s.y2));

  return { x1, y1, x2, y2 };
};

type OcrSymbol = {
  character: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

// OCRと@posの表記揺れを吸収する（空白除去・マイナス記号の統一）
const normalizeToken = (s: string) =>
  s.replace(/\s/g, "").replace(/[−–—]/g, "-");

const isWordChar = (c: string) => /^[A-Za-z0-9_]$/.test(c);

const median = (values: number[]) => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((x, y) => x - y);
  return sorted[Math.floor(sorted.length / 2)];
};

// OCRのsymbolには空白が含まれないため、文字間の隙間から単語境界を推定する。
// 行内の英数字同士の隙間の中央値を「単語内の隙間」とみなし、それより十分大きければ境界とする。
// （画像や書体によって隙間の絶対値が大きく異なるため、行ごとに相対的に判定する）
const createBoundaryScorer = (symbols: OcrSymbol[]) => {
  const innerGaps: number[] = [];
  for (let k = 0; k + 1 < symbols.length; k++) {
    if (isWordChar(symbols[k].character) && isWordChar(symbols[k + 1].character)) {
      innerGaps.push(symbols[k + 1].x1 - symbols[k].x2);
    }
  }
  const height = median(symbols.map((sym) => sym.y2 - sym.y1));
  const threshold = median(innerGaps) + Math.max(2, height * 0.15);

  // 左右の隙間（英数字以外と隣接、または行端なら無限大）
  const gap = (left?: OcrSymbol, right?: OcrSymbol) => {
    if (!left || !right) return Infinity;
    if (!isWordChar(left.character) || !isWordChar(right.character)) {
      return Infinity;
    }
    return right.x1 - left.x2;
  };

  // トークン [start, start+len) の境界らしさ（左右の隙間の小さい方）
  const score = (start: number, len: number) =>
    Math.min(
      gap(symbols[start - 1], symbols[start]),
      gap(symbols[start + len - 1], symbols[start + len])
    );

  return { score, threshold };
};

// 優先度順に並んだ開始位置から、互いに重ならないものを最大 count 個選び、左から順に返す
const pickNonOverlapping = (starts: number[], len: number, count: number) => {
  const picked: number[] = [];
  for (const s of starts) {
    if (picked.length >= count) break;
    if (picked.every((p) => s + len <= p || p + len <= s)) picked.push(s);
  }
  return picked.sort((x, y) => x - y);
};

// 未使用のsymbol上で token に一致する位置を最大 count 個、左から順に返す
const findTokenCandidates = (
  symbols: OcrSymbol[],
  used: boolean[],
  token: string,
  count: number
): number[] => {
  const len = token.length;
  if (len === 0) return [];

  const windows: Array<{ start: number; text: string }> = [];
  for (let s = 0; s + len <= symbols.length; s++) {
    if (used.slice(s, s + len).some(Boolean)) continue;
    const text = normalizeToken(
      symbols
        .slice(s, s + len)
        .map((sym) => sym.character)
        .join("")
    );
    windows.push({ start: s, text });
  }

  const exact = windows.filter((w) => w.text === token).map((w) => w.start);

  if (exact.length > 0) {
    // 識別子（i, key など）は単語境界でのマッチを優先する
    // 例: "while i" の i を探すとき、"while" 内の i にマッチさせない
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
      const { score, threshold } = createBoundaryScorer(symbols);
      const bounded = exact.filter((s) => score(s, len) > threshold);
      // 境界上の候補があればそれだけを使う（余った@posはネスト等とみなし描画しない）
      if (bounded.length > 0) return pickNonOverlapping(bounded, len, count);
      // 境界と判定できない場合のみ、境界らしさ（隙間）が大きい順に使う
      const ranked = [...exact].sort((x, y) => score(y, len) - score(x, len));
      return pickNonOverlapping(ranked, len, count);
    }
    return pickNonOverlapping(exact, len, count);
  }

  // OCR誤認識に備えたあいまいマッチ（2文字以上のみ）
  if (len >= 2) {
    const maxDistance = len <= 3 ? 1 : 2;
    const scored = windows.map((w) => ({
      start: w.start,
      d: levenshteinDistance(w.text, token),
    }));
    const best = Math.min(...scored.map((w) => w.d));
    if (best <= maxDistance) {
      return pickNonOverlapping(
        scored.filter((w) => w.d === best).map((w) => w.start),
        len,
        count
      );
    }
  }
  return [];
};

// @posの置換リストを行のsymbolに割り当てる。
// - @posの出現順序は行内の文字順と一致するとは限らないため、順序に依存しない
// - 長いトークン（A[i]）を先に割り当て、使用済みのsymbolは再利用しない
//   → A[i] の内側の i（ネストした@pos）は割り当て先がなくなり、重なって描画されない
// - 同じトークンが複数ある場合は、@posの出現順に行の左から割り当てる
export const assignReplacementsToSymbols = <
  T extends { from: string; to: string }
>(
  symbols: OcrSymbol[],
  replacements: T[]
): Array<{ replacement: T; matching: OcrSymbol[] }> => {
  const groups = new Map<string, T[]>();
  for (const r of replacements) {
    const key = normalizeToken(r.from);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }

  const used = new Array(symbols.length).fill(false);
  const result: Array<{ replacement: T; matching: OcrSymbol[] }> = [];

  const orderedTokens = [...groups.keys()].sort((a, b) => b.length - a.length);
  for (const token of orderedTokens) {
    const entries = groups.get(token)!;
    const candidates = findTokenCandidates(
      symbols,
      used,
      token,
      entries.length
    );
    entries.forEach((replacement, k) => {
      const start = candidates[k];
      if (start === undefined) return;
      for (let i = start; i < start + token.length; i++) used[i] = true;
      result.push({
        replacement,
        matching: symbols.slice(start, start + token.length),
      });
    });
  }
  return result;
};
