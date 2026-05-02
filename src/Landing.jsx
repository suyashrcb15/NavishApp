import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useNavigate } from "react-router-dom";
import trafficLight from "./assets/images/traffic.png";
import car1 from "./assets/images/car1.png";
import car2 from "./assets/images/car2.png";
import logo from "./assets/images/logo.png";



export default function Landing() {
    const textRef = useRef(null);
    const btnRef = useRef(null);
    const carLeftRef = useRef(null);
    const carRightRef = useRef(null);
    const navigate = useNavigate();



    useEffect(() => {
        gsap.from(textRef.current, {
            opacity: 0,
            y: 20,
            duration: 1,
            ease: "power3.out",
        });

        gsap.from(btnRef.current, {
            opacity: 0,
            y: 20,
            delay: 0.8,
            duration: 1,
            ease: "power3.out",
        });
        gsap.to(carLeftRef.current, {
            x: -30,
            duration: 1.5,
            yoyo: true,
            repeat: -1,
            ease: "power1.inOut",
        });

        gsap.to(carRightRef.current, {
            x: 30,
            duration: 1.5,
            yoyo: true,
            repeat: -1,
            ease: "power1.inOut",
        });
    }, []);

    return (<div
        className="min-h-screen relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e293b]">
            <img
                src={logo}
                alt="Navish Logo"
                className="absolute top-6 w-24 md:w-24 lg:w-24"
            />
            {/* LEFT TRAFFIC LIGHT */}
        <img src={trafficLight} alt="Traffic Light Left"
             className="absolute left-8 bottom-24 h-48 md:h-56 opacity-90"
        /> {/* RIGHT TRAFFIC LIGHT */} <img
            src={trafficLight} alt="Traffic Light Right"
            className="absolute right-8 bottom-24 h-48 md:h-56 opacity-90"
        /> {/* CARS CONTAINER */}
        <div className="absolute bottom-10 flex gap-10 items-center"><img ref={carLeftRef} src={car1} alt="Car Left"
                                                                          className="w-36 md:w-44"/> <img
            ref={carRightRef} src={car2} alt="Car Right" className="w-36 md:w-44"/></div>
        {/* CENTER CONTENT */}
        <div className="text-center relative z-10"><h1 ref={textRef}
                                                       className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-300 to-purple-400 text-transparent bg-clip-text mb-6"> Welcome
            to Indian Version of  Navish App! </h1>
            <button ref={btnRef} onClick={() => navigate("/app")}
                    style={{opacity: 1}}
                    className="relative z-20 px-8 py-3 rounded-xl bg-cyan-400 text-black font-semibold shadow-xl border border-cyan-200 hover:bg-cyan-300 transition active:scale-95"> Enter
                App
            </button>
        </div>
    </div>
    );
}
