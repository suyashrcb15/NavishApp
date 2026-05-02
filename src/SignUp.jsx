import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import sideImage from "./assets/images/hill.jpg";

import {
    createUserWithEmailAndPassword,
    signInWithPopup,
    signInWithPhoneNumber,
    RecaptchaVerifier,
    signInWithCredential,
    PhoneAuthProvider,
} from "firebase/auth";

import { auth, googleProvider } from "./firebaseConfig";

export default function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmationResult, setConfirmationResult] = useState(null);

    const navigate = useNavigate();

    // Setup reCAPTCHA for phone auth
    useEffect(() => {
        window.recaptchaVerifier = new RecaptchaVerifier(
            auth,
            "recaptcha-container",
            {
                size: "invisible",
            }
        );
    }, []);

    // EMAIL SIGNUP
    const handleEmailSignup = async (e) => {
        e.preventDefault();
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            alert("Account created successfully!");
            navigate("/");
        } catch (error) {
            alert(error.message);
        }
    };

    // GOOGLE SIGN IN
    const handleGoogleSignup = async () => {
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
            alert("Phone Verified!");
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
                        Create Your Account Roadies
                    </h2>

                    {/* EMAIL SIGNUP */}
                    <form onSubmit={handleEmailSignup} className="space-y-5">

                        <input
                            type="text"
                            placeholder="Full Name"
                            className="w-full p-3 rounded-xl
            bg-black/40 border border-white/10
            text-white placeholder-gray-400
            focus:ring-2 focus:ring-cyan-400 outline-none transition"
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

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
                            Sign Up with Email
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6 text-gray-400 text-sm">
                        <div className="flex-1 h-px bg-white/10"></div>
                        OR
                        <div className="flex-1 h-px bg-white/10"></div>
                    </div>

                    {/* GOOGLE BUTTON */}
                    <button
                        onClick={handleGoogleSignup}
                        className="w-full py-3 rounded-xl font-semibold
          bg-white text-black
          hover:bg-gray-200 transition active:scale-95 shadow-md">
                        Continue with Google
                    </button>

                    {/* PHONE AUTH */}


                    <div id="recaptcha-container"></div>

                    <p className="text-sm text-center text-gray-400 mt-8">
                        Already have an account?{" "}
                        <Link
                            to="/signin"
                            className="text-cyan-400 hover:underline">
                            Sign In
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}

