export type Mode = 'tabu' | 'draw'
export type Difficulty = 'leicht' | 'mittel' | 'schwer'
export type Phase = 'preparing' | 'turn-prep' | 'countdown' | 'active' | 'turn-end' | 'team-change' | 'round-change' | 'finished'
export interface Word { id: string; term: string; forbidden: string[]; category: string; difficulty: Difficulty; aliases: string[]; synonyms: string[]; draw: boolean; tabu: boolean }
export interface Settings {
  teams: number; rounds: number; seconds: number; mode: Mode | 'mixed'; categories?: string[];
  difficulty: Difficulty | 'alle'; skip: boolean; skipLimit: number; pointLimit: number;
  guessing: 'written' | 'spoken'; autoNext: boolean; wordSource: 'standard' | 'combined' | 'custom';
}
export interface Player { name: string; ready: boolean; joined: number }
export interface Connection { since: number }
export interface Control { host: string; until: number; open: boolean; created: number }
export interface Team { name: string; color: string }
export interface Turn { id: string; round: number; team: string; actor: string; mode: Mode; correct: number; skipped: number; fouls: number }
export interface Game {
  id: string; phase: Phase; rev: number; order: string[]; index: number; round: number;
  scores: Record<string, number>; turn?: Turn; card?: string; at: number; end: number;
  history?: Record<string, Turn>; used?: Record<string, true>; rotations?: Record<string, number>;
}
export interface Prompt { turn: string; actor: string; word: Word }
export interface Action { id: string; turn: string; card: string; kind: 'guess' | 'correct' | 'skip' | 'foul'; text?: string }
export interface Point { x: number; y: number }
export interface Stroke { color: string; width: number; erase: boolean; order: number; points: Record<string, Point>; hidden?: boolean }
export type Room = {
  control: Control | null; settings: Settings | null; game: Game | null;
  players: Record<string, Player>; online: Record<string, Record<string, Connection>>; teams: Record<string, Team>;
  assignments: Record<string, string>; bans: Record<string, true>;
}
