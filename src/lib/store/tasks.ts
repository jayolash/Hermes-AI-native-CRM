/*
 * Tasks Hermes added from the chat (H14), so they show up under "Tasks due"
 * on the Daily Brief. Kept in memory until there is a backend, like the rest
 * of the demo data.
 */
export type AddedTask = { id: string; label: string; due: string };

let added: AddedTask[] = [];

export const addedTasks = () => added;
export function addTask(t: AddedTask) {
  added = [t, ...added.filter((x) => x.id !== t.id)];
}
export function removeTask(id: string) {
  added = added.filter((x) => x.id !== id);
}
