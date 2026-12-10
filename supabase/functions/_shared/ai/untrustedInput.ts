/** Control characters other than tab and newline, which have no place in a note. */
const isControl = (char: string): boolean => {
  const code = char.charCodeAt(0);
  return code < 32 && char !== '\t' && char !== '\n';
};

/**
 * Wraps user-written text for a prompt. It is fenced in a tag the model is told to treat as data,
 * and anything that looks like the fence is neutralised so the text cannot close it early.
 */
export const untrusted = (label: string, text: string, maxLength = 500): string => {
  const cleaned = [...text.slice(0, maxLength).replace(/<\/?untrusted[^>]*>/gi, '')]
    .filter((char) => !isControl(char))
    .join('');
  return `<untrusted label="${label}">\n${cleaned}\n</untrusted>`;
};
