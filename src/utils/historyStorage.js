const STORAGE_KEY = "translation_history";
const MAX_HISTORY = 100;

export const saveTranslationHistory = (entry) => {
    try {
        const existing =
            JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

        const newEntry = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            ...entry,
        };

        const updated = [newEntry, ...existing].slice(0, MAX_HISTORY);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

        return newEntry;
    } catch (err) {
        console.error("Failed to save history:", err);
        return null;
    }
};

export const getTranslationHistory = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (err) {
        console.error("Failed to load history:", err);
        return [];
    }
};

export const clearTranslationHistory = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
        console.error("Failed to clear history:", err);
    }
};

export const deleteHistoryItem = (id) => {
    try {
        const existing = getTranslationHistory();

        const updated = existing.filter((item) => item.id !== id);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

        return updated;
    } catch (err) {
        console.error("Failed to delete history item:", err);
        return [];
    }
};