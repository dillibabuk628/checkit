import type { Snapshot } from "../models/snapshotModel.js";

let latestSnapshot: Snapshot = {
  tasks: [],
  checklists: [],
  tags: [],
  updatedAt: new Date().toISOString()
};

export const readSnapshot = async () => latestSnapshot;

export const writeSnapshot = async (snapshot: Snapshot) => {
  latestSnapshot = { ...snapshot, updatedAt: new Date().toISOString() };
  return latestSnapshot;
};
