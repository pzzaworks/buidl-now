// Unicode text segmentation (UAX #29) helpers shared by the text tools.
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });

/**
 * User-perceived characters (extended grapheme clusters). An emoji, a flag, a family
 * emoji or a letter followed by combining accents is one grapheme even though it
 * spans several UTF-16 code units, so counting or slicing by grapheme never splits it.
 */
export function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

export function graphemeCount(text: string): number {
  return graphemes(text).length;
}

/**
 * Words found by Unicode word segmentation (UAX #29), so accented letters, any
 * script and languages written without spaces (Chinese, Japanese, Thai) are counted.
 * Apostrophes and decimal points stay inside a word (don't, 3.14); words joined by a
 * hyphen with no spaces around it are kept together (e-mail, well-known).
 */
export function extractWords(text: string): string[] {
  const words: string[] = [];
  let previousWasWord = false;
  let pendingHyphen = "";
  for (const { segment, isWordLike } of wordSegmenter.segment(text)) {
    if (isWordLike) {
      if (pendingHyphen) {
        words[words.length - 1] += pendingHyphen + segment;
      } else {
        words.push(segment);
      }
      previousWasWord = true;
      pendingHyphen = "";
    } else {
      pendingHyphen = previousWasWord && (segment === "-" || segment === "\u2010") ? segment : "";
      previousWasWord = false;
    }
  }
  return words;
}
