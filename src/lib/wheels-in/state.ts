import { IntervalTree } from './intervalTree';
import type { Case } from './types';

// Keeps track of every room and every surgeon
export class ScheduleIndex {
  private rooms = new Map<string, IntervalTree>();
  private surgeons = new Map<string, IntervalTree>();
  private spot = new Map<string, { roomId: string; surgeonId: string }>();

  constructor(cases: Case[] = []) {
    for (const c of cases) if (c.status !== 'cancelled') this.put(c);
  }

  private tree(map: Map<string, IntervalTree>, key: string): IntervalTree {
    let t = map.get(key);
    if (!t) map.set(key, (t = new IntervalTree()));
    return t;
  }

  // Add a surgery, or move it
  put(c: Pick<Case, 'id' | 'roomId' | 'surgeonId' | 'start' | 'end'>): void {
    this.drop(c.id);
    this.tree(this.rooms, c.roomId).insert(c.id, c.start, c.end);
    this.tree(this.surgeons, c.surgeonId).insert(c.id, c.start, c.end);
    this.spot.set(c.id, { roomId: c.roomId, surgeonId: c.surgeonId });
  }

  drop(id: string): void {
    const s = this.spot.get(id);
    if (!s) return;
    this.tree(this.rooms, s.roomId).remove(id);
    this.tree(this.surgeons, s.surgeonId).remove(id);
    this.spot.delete(id);
  }

  // Surgeries in this room between two times
  inRoom(roomId: string, start: number, end: number, skipId?: string): string[] {
    return this.tree(this.rooms, roomId).search(start, end).filter((id) => id !== skipId);
  }

  // Surgeries for this surgeon between two times
  forSurgeon(surgeonId: string, start: number, end: number, skipId?: string): string[] {
    return this.tree(this.surgeons, surgeonId).search(start, end).filter((id) => id !== skipId);
  }
}
