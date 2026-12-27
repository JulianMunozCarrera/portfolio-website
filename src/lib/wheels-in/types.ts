// Times are minutes after midnight, so 450 is 7:30 am

// The steps of a surgery, in order
export type Status = 'scheduled' | 'wheels_in' | 'incision' | 'closing' | 'wheels_out' | 'cancelled';

export type Priority = 'elective' | 'urgent' | 'emergency';

export interface Room {
  id: string;
  name: string;
  specialty: string;
}

export interface Surgeon {
  id: string;
  name: string;
  specialty: string;
  // Can take emergencies
  onCall: boolean;
}

// One surgery
export interface Case {
  id: string;
  roomId: string;
  surgeonId: string;
  procedure: string;
  patient: string;
  // When it happens now
  start: number;
  end: number;
  // When it was first planned
  plannedStart: number;
  // How many minutes it takes
  duration: number;
  status: Status;
  priority: Priority;
  // Goes up by one after every change
  version: number;
  // When each step really happened
  times: Partial<Record<Status, number>>;
}

export interface BoardState {
  seed: number;
  rooms: Room[];
  surgeons: Surgeon[];
  cases: Record<string, Case>;
}

// A room and a time
export interface Slot {
  roomId: string;
  start: number;
  end: number;
}

// Hospital rules
export const FIRST_CASE = 7 * 60 + 30; // first surgery at 7:30
export const DAY_END = 17 * 60; // day ends at 17:00
export const TURNOVER = 15; // minutes to clean a room
export const SURGEON_GAP = 10; // minutes of break for a surgeon
export const PREP = 10; // minutes to bring in an emergency patient
