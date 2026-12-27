import { repair, type Move } from './repair';
import { ScheduleIndex } from './state';
import { DAY_END, PREP, SURGEON_GAP, TURNOVER, type BoardState, type Case } from './types';

// How bad each kind of delay is (bigger = worse)
const COST = {
  emergencyWait: 8, // emergency patient waiting
  delayElective: 1, // normal surgery moved later
  delayUrgent: 3, // urgent surgery moved later
  overtime: 2, // staff staying late
};

interface BumpOption {
  roomId: string;
  surgeonId: string;
  start: number;
  cost: number;
  casesMoved: number;
  minutesDelayed: number;
}

export interface BumpPlan extends BumpOption {
  end: number;
  moves: Move[];
  // The best choice for each room
  options: BumpOption[];
}

// Tries every room and picks the one that delays people the least
export function planBump(state: BoardState, now: number, emergency: Case): BumpPlan {
  const cases = Object.values(state.cases).filter((c) => c.status !== 'cancelled');
  const index = new ScheduleIndex(cases);
  const onCall = state.surgeons.filter((s) => s.onCall);
  const surgeons = onCall.length > 0 ? onCall : state.surgeons;

  // Surgeries that cannot be moved
  const wall = (id: string) => {
    const c = state.cases[id];
    return c.status !== 'scheduled' || c.priority === 'emergency';
  };

  let best: BumpPlan | null = null;
  const options: BumpOption[] = [];

  for (const room of state.rooms) {
    for (const surgeon of surgeons) {
      // Find the first time that is free
      let start = now + PREP;
      for (let moved = true; moved; ) {
        moved = false;
        const end = start + emergency.duration;
        for (const id of index.inRoom(room.id, start - TURNOVER, end + TURNOVER)) {
          if (wall(id) && state.cases[id].end + TURNOVER > start) {
            start = state.cases[id].end + TURNOVER;
            moved = true;
          }
        }
        for (const id of index.forSurgeon(surgeon.id, start - SURGEON_GAP, end + SURGEON_GAP)) {
          if (wall(id) && state.cases[id].end + SURGEON_GAP > start) {
            start = state.cases[id].end + SURGEON_GAP;
            moved = true;
          }
        }
      }

      // Add the emergency and move the others later
      const placed: Case = { ...emergency, roomId: room.id, surgeonId: surgeon.id, start, end: start + emergency.duration };
      const pinned = new Set(cases.filter((c) => c.priority === 'emergency').map((c) => c.id));
      pinned.add(placed.id);
      const moves = repair([...cases, placed], [placed.id], pinned);

      // Add up how bad all the delays are
      let cost = (start - now) * COST.emergencyWait;
      let minutesDelayed = 0;
      for (const m of moves) {
        const c = state.cases[m.id];
        const delay = m.start - m.from.start;
        minutesDelayed += delay;
        cost += delay * (c.priority === 'urgent' ? COST.delayUrgent : COST.delayElective);
        cost += (Math.max(0, m.end - DAY_END) - Math.max(0, m.from.end - DAY_END)) * COST.overtime;
      }

      const option: BumpOption = { roomId: room.id, surgeonId: surgeon.id, start, cost, casesMoved: moves.length, minutesDelayed };
      // Keep the best surgeon for each room
      const seen = options.findIndex((o) => o.roomId === room.id);
      if (seen === -1) options.push(option);
      else if (cost < options[seen].cost) options[seen] = option;

      if (!best || cost < best.cost) best = { ...option, end: placed.end, moves, options };
    }
  }

  if (!best) throw new Error('no rooms on the board');
  return best;
}
