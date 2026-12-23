export interface PTask { id: string; name: string; mins: number; after: string[] }
export interface PTemplate { id: string; name: string; available: number; tasks: PTask[] }
export const TEMPLATES: PTemplate[] = [
  { id: "magazine", name: "Create a magazine issue", available: 240, tasks: [
    { id: "theme", name: "Choose a theme and title", mins: 20, after: [] },
    { id: "plan", name: "Plan the pages", mins: 25, after: ["theme"] },
    { id: "write", name: "Write the articles", mins: 90, after: ["plan"] },
    { id: "art", name: "Draw or photograph the pictures", mins: 60, after: ["plan"] },
    { id: "layout", name: "Lay out the pages", mins: 45, after: ["write", "art"] },
    { id: "check", name: "Proofread and fix", mins: 20, after: ["layout"] } ] },
  { id: "friends", name: "Organise an afternoon with friends", available: 120, tasks: [
    { id: "date", name: "Agree a date with a parent", mins: 10, after: [] },
    { id: "invite", name: "Message your friends", mins: 10, after: ["date"] },
    { id: "plan", name: "Plan activities", mins: 20, after: ["date"] },
    { id: "snacks", name: "Make a snack list and shop", mins: 45, after: ["invite"] },
    { id: "setup", name: "Set up the space", mins: 20, after: ["plan", "snacks"] } ] },
  { id: "craft", name: "Plan a craft project", available: 150, tasks: [
    { id: "idea", name: "Pick an idea and sketch it", mins: 20, after: [] },
    { id: "list", name: "List materials", mins: 10, after: ["idea"] },
    { id: "gather", name: "Gather or buy materials", mins: 40, after: ["list"] },
    { id: "make", name: "Make it", mins: 60, after: ["gather"] },
    { id: "tidy", name: "Tidy up", mins: 15, after: ["make"] } ] },
  { id: "assignment", name: "Prepare a school assignment", available: 300, tasks: [
    { id: "read", name: "Read the task sheet and rubric", mins: 15, after: [] },
    { id: "research", name: "Research and take notes", mins: 90, after: ["read"] },
    { id: "outline", name: "Write an outline", mins: 30, after: ["research"] },
    { id: "draft", name: "Write the draft", mins: 90, after: ["outline"] },
    { id: "edit", name: "Edit and check against the rubric", mins: 40, after: ["draft"] },
    { id: "submit", name: "Format and submit", mins: 15, after: ["edit"] } ] },
  { id: "petsitting", name: "Run a small pet-sitting business", available: 180, tasks: [
    { id: "ok", name: "Agree the plan with a parent", mins: 15, after: [] },
    { id: "price", name: "Set prices and services", mins: 20, after: ["ok"] },
    { id: "flyer", name: "Design a flyer", mins: 45, after: ["price"] },
    { id: "share", name: "Share the flyer with neighbours you know", mins: 30, after: ["flyer"] },
    { id: "book", name: "Set up a booking sheet", mins: 25, after: ["price"] },
    { id: "kit", name: "Pack a pet-care kit", mins: 20, after: ["ok"] } ] },
];
/** True when every task comes after all the tasks it depends on. */
export function validOrder(order: string[], tasks: PTask[]): { ok: boolean; problems: string[] } {
  const pos: Record<string, number> = {};
  order.forEach((id, i) => (pos[id] = i));
  const problems: string[] = [];
  for (const t of tasks) for (const a of t.after) if (pos[a] > pos[t.id]) problems.push("\"" + t.name + "\" needs \"" + tasks.find((x) => x.id === a)!.name + "\" first.");
  return { ok: problems.length === 0, problems };
}
export interface Slot { id: string; start: number; end: number }
export function schedule(order: string[], mins: Record<string, number>, start: number): Slot[] {
  let t = start;
  return order.map((id) => { const s = { id, start: t, end: t + (mins[id] || 0) }; t = s.end; return s; });
}
export const totalMins = (mins: Record<string, number>) => Object.values(mins).reduce((a, b) => a + b, 0);
