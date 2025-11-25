export const splitSentenceIntoWords = (sentence: string): string[] => {
  return sentence.replace(/"/g, '').trim().split(/\s+/);
};