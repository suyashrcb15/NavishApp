import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig";
import "leaflet/dist/leaflet.css";




import Landing from "./Landing";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import MainApp from "./MainApp";
import Contact from "./Contact";
import SmartMap from "./SmartMap";
import HistoryPage from "./HistoryPage";

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white bg-black">
                Loading...
            </div>
        );
    }

    return (
        <Routes>
            {/* Landing Page */}
            <Route path="/" element={<Landing />} />

            {/* Auth Pages */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Protected Route */}
            <Route
                path="/app"
                element={user ? <MainApp /> : <Navigate to="/signin" />}
            />

            <Route path="/contact" element={<Contact />} />
            <Route path="/smartmap" element={<SmartMap />} />
            <Route path="/history" element={<HistoryPage />} />
        </Routes>
    );
}

