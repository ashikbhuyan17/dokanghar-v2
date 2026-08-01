export function getPaginationPages(
  current: number,
  last: number,
): Array<number | 'ellipsis'> {
  if (last <= 1) return [1];
  if (last <= 7) {
    return Array.from({ length: last }, (_, index) => index + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', last];
  }

  if (current >= last - 2) {
    return [1, 'ellipsis', last - 3, last - 2, last - 1, last];
  }

  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', last];
}
