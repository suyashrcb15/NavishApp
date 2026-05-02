import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import CameraUpload from "./components/CameraUpload";
import logo from "./assets/images/logo.png";
import { Link } from "react-router-dom";
import SmartMap from "./SmartMap";



export default function MainApp({ goContact }) {
    const [translated, setTranslated] = useState("");
    const [sourceText, setSourceText] = useState("");
    const [lang, setLang] = useState("hi");
    const [speaking, setSpeaking] = useState(false);

    const containerRef = useRef(null);
    const headerRef = useRef(null);
    const headingRef = useRef(null);
    const columnRef = useRef(null);
    const smokeContainerRef = useRef(null);

    // --- SMOKE PARTICLES ---
    const createSmoke = (x, y) => {
        const particle = document.createElement("div");
        particle.className = "smoke-particle";
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;

        smokeContainerRef.current.appendChild(particle);

        gsap.to(particle, {
            x: gsap.utils.random(-50, 50),
            y: gsap.utils.random(-80, -150),
            opacity: 0,
            scale: gsap.utils.random(1.5, 2.5),
            duration: gsap.utils.random(1.2, 2),
            ease: "power2.out",
            onComplete: () => particle.remove(),
        });
    };

    useEffect(() => {
        const handleMove = (e) => createSmoke(e.clientX, e.clientY);
        window.addEventListener("mousemove", handleMove);
        return () => window.removeEventListener("mousemove", handleMove);
    }, []);

    useEffect(() => {
        gsap.from(containerRef.current, {
            opacity: 0,
            y: 40,
            duration: 1.2,
            ease: "power3.out",
        });

        gsap.from(headerRef.current, {
            opacity: 0,
            y: -20,
            duration: 1,
            delay: 0.3,
            ease: "power3.out",
        });

        gsap.fromTo(
            headingRef.current,
            { opacity: 0, y: -50, filter: "blur(10px)" },
            {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 1.3,
                ease: "elastic.out(1, 0.4)",
            }
        );

        gsap.from(columnRef.current, {
            opacity: 0,
            scale: 0.95,
            duration: 1.2,
            delay: 0.6,
            ease: "power3.out",
        });
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#020617] to-black text-white relative overflow-hidden">

            {/* Background Glow */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/20 blur-3xl rounded-full"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/20 blur-3xl rounded-full"></div>

            {/* NAVBAR */}
            <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/40 border-b border-white/10">
                <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">

                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <img src={logo} className="h-10 w-10 object-contain" />
                        <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                            Navish
                        </h1>
                    </div>

                    {/* Links */}
                    <ul className="flex items-center gap-8 text-sm font-medium text-gray-300">
                        <li className="hover:text-cyan-400 transition cursor-pointer">Home</li>
                        <li>
                            <Link
                                to="/smartmap"
                                className="hover:text-cyan-400 transition"
                            >
                                Smart Map
                            </Link>
                        </li>
                        <li><Link
                            to="/history"
                            className="hover:text-cyan-400 transition"
                        >
                            History
                        </Link></li>


                        <Link to="/contact" className="hover:text-cyan-400 transition">
                            Contact
                        </Link>

                        <button
                            onClick={() => {
                                localStorage.removeItem("user");
                                window.location.href = "/signin";
                            }}
                            className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-400/30 text-red-400 hover:bg-red-500/30 transition"
                        >
                            Logout
                        </button>
                    </ul>
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <div className="max-w-6xl mx-auto px-6 py-16">

                {/* Heading */}
                <div className="text-center mb-16">
                    <h2 className="text-5xl font-extrabold bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 text-transparent bg-clip-text">
                        Road Sign Translator
                    </h2>
                    <p className="text-gray-400 mt-4">
                        Capture traffic signs and instantly translate them into your language.
                    </p>
                </div>

                {/* Camera Section */}
                <div className="mb-14">
                    <div className="bg-black/40 border border-white/10 backdrop-blur-2xl rounded-3xl p-10 shadow-2xl">
                        <CameraUpload
                            onTextExtracted={setSourceText}
                            onTranslated={setTranslated}
                            selectedLang={lang}
                        />
                    </div>
                </div>

                {/* Text Sections */}
                <div className="grid md:grid-cols-2 gap-10">

                    {/* Detected */}
                    <div className="bg-black/40 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-xl">
                        <h3 className="text-xl font-semibold mb-6 text-cyan-400">
                            Detected Text
                        </h3>

                        <div className="bg-black/50 rounded-2xl p-6 text-gray-300 min-h-[180px] border border-white/5">
                            {sourceText || "No text detected yet"}
                        </div>
                    </div>

                    {/* Translated */}
                    <div className="bg-black/40 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-purple-400">
                                Translated Text
                            </h3>

                            <select
                                value={lang}
                                onChange={(e) => setLang(e.target.value)}
                                className="bg-black/50 border border-white/10 text-white px-4 py-2 rounded-xl focus:ring-2 focus:ring-cyan-400 outline-none"
                            >
                                <option value="hi">Hindi</option>
                                <option value="en">English</option>
                                <option value="mr">Marathi</option>
                                <option value="ta">Tamil</option>
                                <option value="te">Telugu</option>
                                <option value="bn">Bengali</option>
                                <option value="gu">Gujarati</option>
                                <option value="kn">Kannada</option>
                            </select>
                        </div>

                        <div className="bg-black/50 rounded-2xl p-6 mb-6 text-gray-300 min-h-[180px] border border-white/5">
                            {translated || "Translation will appear here"}
                        </div>

                        <div className="flex gap-4">

                            <button
                                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 py-3 rounded-xl font-medium hover:scale-105 transition"
                                onClick={() => {
                                    if (!translated) return;
                                    const u = new SpeechSynthesisUtterance(translated);
                                    u.lang = `${lang}-IN`;
                                    setSpeaking(true);
                                    u.onend = () => setSpeaking(false);
                                    window.speechSynthesis.speak(u);
                                }}
                            >
                                {speaking ? "Speaking..." : "Speak"}
                            </button>

                            <button
                                className="flex-1 bg-white/10 border border-white/10 py-3 rounded-xl hover:bg-white/20 transition"
                                onClick={() =>
                                    navigator.clipboard.writeText(translated || "")
                                }
                            >
                                Copy
                            </button>

                        </div>
                    </div>

                </div>

                {/* Footer */}
                <footer className="mt-20 text-center text-gray-500 text-sm">
                    Built with ❤️ using Tesseract.js, GSAP & Firebase
                </footer>
            </div>
        </div>
    );

}
