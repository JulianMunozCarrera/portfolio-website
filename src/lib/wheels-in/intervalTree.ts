// Quickly finds which surgeries happen at a given time

interface Node {
  id: string;
  start: number;
  end: number;
  pri: number;
  maxEnd: number;
  left: Node | null;
  right: Node | null;
}

// Turns text into a number, always the same one
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Save the latest end time in this part of the tree
function update(n: Node): Node {
  n.maxEnd = Math.max(n.end, n.left ? n.left.maxEnd : -Infinity, n.right ? n.right.maxEnd : -Infinity);
  return n;
}

// Does this one start earlier?
function before(a: Node, start: number, id: string): boolean {
  return a.start < start || (a.start === start && a.id < id);
}

// Split the tree into earlier and later
function split(n: Node | null, start: number, id: string): [Node | null, Node | null] {
  if (!n) return [null, null];
  if (before(n, start, id)) {
    const [a, b] = split(n.right, start, id);
    n.right = a;
    return [update(n), b];
  }
  const [a, b] = split(n.left, start, id);
  n.left = b;
  return [a, update(n)];
}

// Join two trees back together
function merge(a: Node | null, b: Node | null): Node | null {
  if (!a) return b;
  if (!b) return a;
  if (a.pri > b.pri) {
    a.right = merge(a.right, b);
    return update(a);
  }
  b.left = merge(a, b.left);
  return update(b);
}

export class IntervalTree {
  private root: Node | null = null;
  // Remember each time so it can be removed later
  private where = new Map<string, { start: number; end: number }>();

  get size(): number {
    return this.where.size;
  }

  has(id: string): boolean {
    return this.where.has(id);
  }

  // Add a surgery, or replace the old one
  insert(id: string, start: number, end: number): void {
    if (this.where.has(id)) this.remove(id);
    const node: Node = { id, start, end, pri: hash(id), maxEnd: end, left: null, right: null };
    const [a, b] = split(this.root, start, id);
    this.root = merge(merge(a, node), b);
    this.where.set(id, { start, end });
  }

  // Remove a surgery
  remove(id: string): void {
    const spot = this.where.get(id);
    if (!spot) return;
    const [a, rest] = split(this.root, spot.start, id);
    // It is now the first one, so cut it off
    const [, b] = split(rest, spot.start, id + '\u0000');
    this.root = merge(a, b);
    this.where.delete(id);
  }

  // Find every surgery between two times
  search(start: number, end: number): string[] {
    const found: string[] = [];
    const walk = (n: Node | null) => {
      // Everything here ended already, so skip it
      if (!n || n.maxEnd <= start) return;
      walk(n.left);
      // This one starts too late, and so do the next ones
      if (n.start >= end) return;
      if (n.end > start) found.push(n.id);
      walk(n.right);
    };
    walk(this.root);
    return found;
  }
}
