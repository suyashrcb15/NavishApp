import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyDiUDvjXpbD0oZQNJeumg0VFTY4MAbRNB8",
    authDomain: "navish-a01fa.firebaseapp.com",
    projectId: "navish-a01fa",
    storageBucket: "navish-a01fa.firebasestorage.app",
    messagingSenderId: "594516560270",
    appId: "1:594516560270:web:1c57bba6410ef0cf423cdf",
    measurementId: "G-L9K7DLZKRQ"
};

const app = initializeApp(firebaseConfig);

// 🔥 IMPORTANT
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
