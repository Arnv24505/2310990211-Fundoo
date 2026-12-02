import { Note } from "@/lib/api";

export const makeNote = (overrides: Partial<Note> = {}): Note => ({
  _id: "1",
  title: "Groceries",
  content: "milk and eggs",
  labels: ["home"],
  isArchived: false,
  isTrashed: false,
  collaborators: [],
  ...overrides,
});