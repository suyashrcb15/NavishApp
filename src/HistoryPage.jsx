import React, { useEffect, useState } from "react";
import {
    getTranslationHistory,
    clearTranslationHistory,
    deleteHistoryItem,
} from "../src/utils/historyStorage";

const LANG_LABELS = {
    hi: "Hindi",
    en: "English",
    mr: "Marathi",
    ta: "Tamil",
    te: "Telugu",
    bn: "Bengali",
    gu: "Gujarati",
    kn: "Kannada",
};

export default function HistoryPage() {
    const [history, setHistory] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        setHistory(getTranslationHistory());
    }, []);

    const handleClear = () => {
        clearTranslationHistory();
        setHistory([]);
    };

    const handleDelete = (id) => {
        const updated = deleteHistoryItem(id);
        setHistory(updated);
    };

    const filteredHistory = history.filter(
        (item) =>
            item.originalText
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            item.translatedText
                ?.toLowerCase()
                .includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-6">
            {/* Header */}
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">
                            Translation History
                        </h1>
                        <p className="text-slate-600 mt-1">
                            View all detected text, translations, and road sign analyses
                        </p>
                    </div>

                    <button
                        onClick={handleClear}
                        className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-md"
                    >
                        Clear All History
                    </button>
                </div>

                {/* Search */}
                <div className="mb-8">
                    <input
                        type="text"
                        placeholder="Search detected or translated text..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full p-4 rounded-2xl border border-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Empty State */}
                {filteredHistory.length === 0 ? (
                    <div className="bg-white rounded-3xl shadow-md p-10 text-center">
                        <p className="text-lg text-slate-500">
                            No translation history found.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {filteredHistory.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden"
                            >
                                {/* Image */}
                                {item.image && (
                                    <img
                                        src={item.image}
                                        alt="Captured road sign"
                                        className="w-full h-52 object-cover"
                                    />
                                )}

                                {/* Content */}
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                                            {LANG_LABELS[item.targetLang] ||
                                                item.targetLang}
                                        </span>

                                        <button
                                            onClick={() =>
                                                handleDelete(item.id)
                                            }
                                            className="text-red-500 hover:text-red-700 font-bold"
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs font-semibold uppercase text-slate-500">
                                                Detected Text
                                            </p>
                                            <p className="text-slate-800 mt-1">
                                                {item.originalText}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase text-slate-500">
                                                Translation
                                            </p>
                                            <p className="text-emerald-700 mt-1 font-medium">
                                                {item.translatedText}
                                            </p>
                                        </div>

                                        {item.analysisText && (
                                            <div>
                                                <p className="text-xs font-semibold uppercase text-slate-500">
                                                    Safety Analysis
                                                </p>
                                                <p className="text-slate-700 mt-1">
                                                    {item.analysisText}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500">
                                        {item.timestamp}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}