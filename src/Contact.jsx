import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function Contact() {
    const containerRef = useRef(null);
    const headingRef = useRef(null);

    useEffect(() => {
        gsap.from(containerRef.current, {
            opacity: 0,
            y: 40,
            duration: 1.2,
            ease: "power3.out",
        });

        gsap.from(headingRef.current, {
            opacity: 0,
            y: -30,
            duration: 1,
            delay: 0.2,
            ease: "power3.out",
        });
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center
        bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e293b]
        px-6">

            <div
                ref={containerRef}
                className="w-full max-w-3xl p-10 rounded-3xl
                bg-black/30 border border-white/10
                backdrop-blur-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)]"
            >
                {/* HEADING */}
                <h1
                    ref={headingRef}
                    className="text-4xl md:text-5xl font-extrabold text-center mb-4
                    bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300
                    text-transparent bg-clip-text"
                >
                    Contact Navish
                </h1>

                <p className="text-center text-gray-300 mb-10">
                    Have feedback, ideas, or want to collaborate?
                    <br />We’d love to hear from you.
                </p>

                {/* CONTACT FORM */}
                <form className="space-y-6">
                    <input
                        type="text"
                        placeholder="Your Name"
                        className="w-full px-5 py-3 rounded-xl
                        bg-black/50 border border-white/10
                        text-white placeholder-gray-400
                        focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />

                    <input
                        type="email"
                        placeholder="Your Email"
                        className="w-full px-5 py-3 rounded-xl
                        bg-black/50 border border-white/10
                        text-white placeholder-gray-400
                        focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />

                    <textarea
                        rows="5"
                        placeholder="Your Message"
                        className="w-full px-5 py-3 rounded-xl
                        bg-black/50 border border-white/10
                        text-white placeholder-gray-400
                        focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-none"
                    ></textarea>

                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-semibold
                        bg-gradient-to-r from-cyan-400 to-purple-500
                        text-black shadow-lg
                        hover:opacity-90 transition active:scale-95"
                    >
                        Send Message ✉️
                    </button>
                </form>

                {/* EXTRA INFO */}
                <div className="mt-10 text-center text-sm text-gray-400">
                    <p>📍 India</p>
                    <p>📧 support@navish.app</p>
                    <p className="mt-2">
                        Built with ❤️ for safer roads
                    </p>
                </div>
            </div>
        </div>
    );
}
