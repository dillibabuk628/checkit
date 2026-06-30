let latestSnapshot = {
    tasks: [],
    checklists: [],
    tags: [],
    updatedAt: new Date().toISOString()
};
export const readSnapshot = async () => latestSnapshot;
export const writeSnapshot = async (snapshot) => {
    latestSnapshot = { ...snapshot, updatedAt: new Date().toISOString() };
    return latestSnapshot;
};
