/**
 * Which characters of `next` differ from the character `prev` showed in the
 * same place — "the same place" counted **from the right**, because that is
 * how a number lines up: the units stay under the units when 9,990 becomes
 * 10,020, and a digit that only appeared on the left (the new `1`) is new.
 *
 * Every character is compared, separators included, so a comma that appears
 * when the number gains a group is new too. `prev === null` (nothing shown
 * yet) marks nothing as changed: a number that mounts has not just changed.
 */
export const changedDigits = (prev: string | null, next: string): boolean[] => {
  const chars = [...next];
  if (prev === null) return chars.map(() => false);
  const before = [...prev];
  const offset = before.length - chars.length;
  return chars.map((char, i) => before[i + offset] !== char);
};
