import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import sideImage from "./assets/images/road.jpg";

import {
    signInWithEmailAndPassword,
    signInWithPopup,
    signInWithPhoneNumber,
    RecaptchaVerifier,
} from "firebase/auth";

import { auth, googleProvider } from "./firebaseConfig";

export default function SignIn() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmationResult, setConfirmationResult] = useState(null);

    const navigate = useNavigate();

    // Setup reCAPTCHA
    useEffect(() => {
        window.recaptchaVerifier = new RecaptchaVerifier(
            auth,
            "recaptcha-container",
            {
                size: "invisible",
            }
        );
    }, []);

    // EMAIL LOGIN
    const handleEmailSignin = async (e) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            alert("Login successful!");
            navigate("/");
        } catch (error) {
            alert(error.message);
        }
    };

    // GOOGLE LOGIN
    const handleGoogleSignin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            navigate("/");
        } catch (error) {
            alert(error.message);
        }
    };

    // SEND OTP
    const handleSendOTP = async () => {
        try {
            const appVerifier = window.recaptchaVerifier;
            const result = await signInWithPhoneNumber(auth, phone, appVerifier);
            setConfirmationResult(result);
            alert("OTP Sent!");
        } catch (error) {
            alert(error.message);
        }
    };

    // VERIFY OTP
    const handleVerifyOTP = async () => {
        try {
            await confirmationResult.confirm(otp);
            alert("Phone Login Successful!");
            navigate("/");
        } catch (error) {
            alert("Invalid OTP");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center
  bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e293b]
  relative overflow-hidden px-4">

            {/* Background Glow */}
            <div className="absolute -top-20 -left-20 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>

            <div className="flex w-full max-w-6xl rounded-3xl overflow-hidden
    shadow-2xl backdrop-blur-xl border border-white/10">

                {/* LEFT IMAGE */}
                <div className="hidden md:flex w-1/2 items-center justify-center
      bg-black/40 backdrop-blur-2xl p-10">
                    <img
                        src={sideImage}
                        alt="Traffic Illustration"
                        className="w-80 drop-shadow-2xl hover:scale-105 transition duration-500"
                    />
                </div>

                {/* RIGHT FORM */}
                <div className="w-full md:w-1/2 p-10
      bg-white/5 backdrop-blur-xl">

                    <h2 className="text-3xl font-bold mb-8 text-center
        bg-gradient-to-r from-cyan-400 to-purple-500
        text-transparent bg-clip-text">
                        Welcome Back Roadies
                    </h2>

                    {/* EMAIL LOGIN */}
                    <form onSubmit={handleEmailSignin} className="space-y-5">

                        <input
                            type="email"
                            placeholder="Email Address"
                            className="w-full p-3 rounded-xl
            bg-black/40 border border-white/10
            text-white placeholder-gray-400
            focus:ring-2 focus:ring-cyan-400 outline-none transition"
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            className="w-full p-3 rounded-xl
            bg-black/40 border border-white/10
            text-white placeholder-gray-400
            focus:ring-2 focus:ring-purple-400 outline-none transition"
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="w-full py-3 rounded-xl font-semibold
            bg-gradient-to-r from-cyan-400 to-purple-500
            text-black shadow-lg
            hover:opacity-90 transition active:scale-95">
                            Login with Email
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6 text-gray-400 text-sm">
                        <div className="flex-1 h-px bg-white/10"></div>
                        OR
                        <div className="flex-1 h-px bg-white/10"></div>
                    </div>

                    {/* GOOGLE LOGIN */}
                    <button
                        onClick={handleGoogleSignin}
                        className="w-full py-3 rounded-xl font-semibold
          bg-white text-black
          hover:bg-gray-200 transition active:scale-95 shadow-md">
                        Continue with Google
                    </button>



                    <div id="recaptcha-container"></div>

                    <p className="text-sm text-center text-gray-400 mt-8">
                        Don’t have an account?{" "}
                        <Link
                            to="/signup"
                            className="text-cyan-400 hover:underline">
                            Sign Up
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}
