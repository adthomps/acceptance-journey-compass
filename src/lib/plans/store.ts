// Saved-plans contract. The skeleton keeps plans in memory for this visit and
// uses a stand-in user; a real account-backed store implements the same interface.
export interface SavedPlan { id: string; name: string; search: Record<string, unknown>; createdAt: string }
export interface PlanUser { id: string; email: string }
export interface PlanStore {
  currentUser(): PlanUser | null;
  list(): Promise<SavedPlan[]>;
  save(name: string, search: Record<string, unknown>): Promise<SavedPlan>;
  remove(id: string): Promise<void>;
}

const plans: SavedPlan[] = [];
export const memoryPlanStore: PlanStore = {
  currentUser: () => ({ id: "demo", email: "demo@example.com" }),
  async list() { return [...plans]; },
  async save(name, search) {
    const p = { id: crypto.randomUUID(), name: name.trim() || "Untitled plan", search, createdAt: new Date().toISOString() };
    plans.unshift(p);
    return p;
  },
  async remove(id) { const i = plans.findIndex((p) => p.id === id); if (i >= 0) plans.splice(i, 1); },
};
