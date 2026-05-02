import React, { useRef, useState } from "react";
import Tesseract from "tesseract.js";

import { saveTranslationHistory } from "../utils/historyStorage";




// ─── Supported Language Names ────────────────────────────────────────────────
const LANG_NAMES = {
    hi: "Hindi",
    en: "English",
    mr: "Marathi",
    ta: "Tamil",
    te: "Telugu",
    bn: "Bengali",
    gu: "Gujarati",
    kn: "Kannada",
};

// ─── Tesseract OCR Language Mapping ──────────────────────────────────────────
const OCR_LANG_MAP = {
    en: "eng",
    hi: "hin",
    mr: "mar",
    ta: "tam",
    te: "tel",
    bn: "ben",
    gu: "guj",
    kn: "kan",
};

// ─── Claude API Helper ───────────────────────────────────────────────────────
async function callClaude(prompt) {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

    if (!apiKey) {
        throw new Error(
            "VITE_ANTHROPIC_API_KEY is not set. Add it to your .env file."
        );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
            model: "claude-haiku-4-5-20251001",
            max_tokens: 1024,
            messages: [{ role: "user", content: prompt }],
        }),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Claude API error (${response.status}): ${err}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text?.trim() ?? "";
}

// ─── Translation via Claude ──────────────────────────────────────────────────
async function translateWithClaude(text, targetLang) {
    const langName = LANG_NAMES[targetLang] ?? targetLang;

    const prompt = `You are a professional road-sign translator.

Detect the original language of the provided road sign text first.
Then translate it accurately into ${langName}.
If the text is already in ${langName}, return it unchanged.

Return ONLY the translated road sign text.
No explanation, no quotes, no extra lines.

Text:
${text}`;

    return callClaude(prompt);
}

// ─── Road Sign Analysis via Claude ───────────────────────────────────────────
async function analyzeSignWithClaude(text, targetLang) {
    const langName = LANG_NAMES[targetLang] ?? targetLang;

    const prompt = `You are a road-safety assistant.

A road sign has been scanned and contains:
"${text}"

Provide:
1. A brief explanation of what this road sign means for drivers (1-2 sentences).
2. Important safety advice related to it (1 sentence).

Reply entirely in ${langName} using natural local phrasing.
Keep it concise and clear.`;

    return callClaude(prompt);
}

// ─── Fallback Translation via MyMemory ───────────────────────────────────────
// ─── Replace your translateWithMyMemory function with this fixed version ───
async function translateWithMyMemory(text, target) {
    try {
        // MyMemory does NOT support auto detection.
        // So first detect source language manually using a simple heuristic.
        const detectLanguage = (input) => {
            // Hindi / Devanagari
            if (/[\u0900-\u097F]/.test(input)) return "hi";

            // Bengali
            if (/[\u0980-\u09FF]/.test(input)) return "bn";

            // Gujarati
            if (/[\u0A80-\u0AFF]/.test(input)) return "gu";

            // Tamil
            if (/[\u0B80-\u0BFF]/.test(input)) return "ta";

            // Telugu
            if (/[\u0C00-\u0C7F]/.test(input)) return "te";

            // Kannada
            if (/[\u0C80-\u0CFF]/.test(input)) return "kn";

            // Marathi often uses Devanagari too
            if (/[\u0900-\u097F]/.test(input)) return "mr";

            // Default English
            return "en";
        };

        const sourceLang = detectLanguage(text);

        // If source and target are same, return original
        if (sourceLang === target) {
            return text;
        }

        const res = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
                text
            )}&langpair=${sourceLang}|${target}`
        );

        if (!res.ok) {
            throw new Error(`MyMemory error: ${res.status}`);
        }

        const data = await res.json();

        return (
            data?.responseData?.translatedText ||
            data?.matches?.[0]?.translation ||
            text
        );
    } catch (err) {
        console.warn("MyMemory fallback failed:", err);
        return text; // fallback to original text
    }
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function CameraUpload({
                                         onTextExtracted,
                                         onTranslated,
                                         onAnalysis,
                                         selectedLang = "en",
                                         theme = "light",
                                     }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileRef = useRef(null);

    const [streaming, setStreaming] = useState(false);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [snap, setSnap] = useState(null);
    const [stage, setStage] = useState("");
    const [error, setError] = useState("");

    // ─── Open Camera ─────────────────────────────────────────────────────────
    const openCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            setStreaming(true);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Camera access denied or unavailable.");
        }
    };

    // ─── Capture Image ───────────────────────────────────────────────────────
    const captureImage = () => {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        if (!canvas || !video) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);

        const imageUrl = canvas.toDataURL("image/png");

        setSnap(imageUrl);
        processImage(imageUrl);
    };

    // ─── Handle File Upload ──────────────────────────────────────────────────
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = (ev) => {
            const imageUrl = ev.target.result;

            setSnap(imageUrl);
            processImage(imageUrl);
        };

        reader.readAsDataURL(file);
    };

    // ─── UPDATED processImage WITH HISTORY STORAGE ───────────────────────────────
// IMPORTANT:
// 1. Add this import at top:
// import { saveTranslationHistory } from "../utils/historyStorage";

    const processImage = async (image) => {
        setLoading(true);
        setProgress(0);
        setError("");
        setStage("");

        onTextExtracted?.("");
        onTranslated?.("");
        onAnalysis?.("");

        try {
            // Step 1: OCR
            setStage("ocr");

            const ocrLang = OCR_LANG_MAP[selectedLang] || "eng";
            const langPack = `eng+${ocrLang}`;

            const worker = await Tesseract.createWorker({
                logger: (m) => {
                    if (m.status === "recognizing text") {
                        setProgress(Math.round(m.progress * 100));
                    }
                },
            });

            await worker.load();
            await worker.loadLanguage(langPack);
            await worker.initialize(langPack);

            const { data } = await worker.recognize(image);

            await worker.terminate();

            const text = data.text.trim();

            onTextExtracted?.(text || "— No text detected —");

            if (!text) {
                setLoading(false);
                setStage("");
                return;
            }

            // Step 2: Translation
            setStage("translating");

            let translated = "";

            try {
                translated = await translateWithClaude(
                    text,
                    selectedLang
                );
            } catch (claudeErr) {
                console.warn(
                    "Claude translation failed, using MyMemory fallback:",
                    claudeErr.message
                );

                translated = await translateWithMyMemory(
                    text,
                    selectedLang
                );
            }

            translated =
                translated || "— Translation unavailable —";

            onTranslated?.(translated);

            // Step 3: Sign Analysis
            let analysisResult = "";

            if (onAnalysis) {
                setStage("analyzing");

                try {
                    analysisResult =
                        await analyzeSignWithClaude(
                            text,
                            selectedLang
                        );

                    onAnalysis(analysisResult);
                } catch (analysisErr) {
                    console.warn(
                        "Sign analysis failed:",
                        analysisErr.message
                    );

                    analysisResult =
                        "— Analysis unavailable (check Claude API key) —";

                    onAnalysis(analysisResult);
                }
            }

            // Step 4: SAVE TO HISTORY
            saveTranslationHistory({
                originalText: text,
                translatedText: translated,
                analysisText: analysisResult,
                targetLang: selectedLang,
                image,
            });
        } catch (err) {
            console.error(err);
            setError(`Processing failed: ${err.message}`);
        }

        setLoading(false);
        setStage("");
    };

    // ─── UI Labels ───────────────────────────────────────────────────────────
    const stageLabel =
        {
            ocr: `Extracting text… ${progress}%`,
            translating: "Translating sign…",
            analyzing: "Analyzing road sign…",
        }[stage] ?? "";

    // ─── Theme Styles ────────────────────────────────────────────────────────
    const cardCls =
        theme === "light"
            ? "bg-white/80 border-slate-200 text-slate-800"
            : "bg-black/40 border-white/10 text-white";

    const btnBase =
        "px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition active:scale-95";

    // ─── Render ──────────────────────────────────────────────────────────────
    return (
        <div
            className={`p-6 rounded-2xl border backdrop-blur-xl shadow-xl ${cardCls} transition-all duration-500`}
        >
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mb-5 ">
                <button
                    onClick={openCamera}
                    className={`${btnBase} bg-emerald-600 hover:bg-emerald-700 text-white`}
                >
                    📷 Open Camera
                </button>

                {streaming && (
                    <button
                        onClick={captureImage}
                        disabled={loading}
                        className={`${btnBase} bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50`}
                    >
                        🖼 Capture
                    </button>
                )}

                <button
                    onClick={() => fileRef.current?.click()}
                    disabled={loading}
                    className={`${btnBase} ${
                        theme === "light"
                            ? "bg-white border border-slate-300 hover:bg-slate-100 text-slate-800"
                            : "bg-black/40 border border-white/10 hover:bg-black/60 text-white"
                    }`}
                >
                    📁 Upload Image
                </button>

                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                />
            </div>

            {/* Live Camera Feed */}
            {streaming && (
                <div className="mb-4">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full max-w-md rounded-xl border border-white/20 shadow-lg"
                    />
                </div>
            )}

            {/* Captured Snapshot */}
            {snap && (
                <div className="mb-4">
                    <p className="text-xs font-medium mb-1 opacity-70">
                        Captured Image
                    </p>
                    <img
                        src={snap}
                        alt="snapshot"
                        className="w-full max-w-md rounded-xl shadow-md border border-white/20"
                    />
                </div>
            )}

            {/* Progress */}
            {loading && (
                <div className="flex items-center gap-3 mt-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin opacity-70" />
                    <span className="text-sm opacity-80">
                        {stageLabel}
                    </span>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="mt-3 px-4 py-3 rounded-xl text-sm bg-red-100 text-red-700 border border-red-300">
                    ⚠ {error}
                </div>
            )}

            {/* Hidden Canvas */}
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
}