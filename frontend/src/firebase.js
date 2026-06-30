import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== "your_api_key_here";

let auth = null;
let googleProvider = null;
let githubProvider = null;

if (isConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });
    
    githubProvider = new GithubAuthProvider();
    githubProvider.setCustomParameters({ prompt: "select_account" });
    
    console.log("🔥 Firebase initialized successfully.");
  } catch (err) {
    console.error("❌ Firebase initialization error:", err);
  }
} else {
  console.warn("⚠️ Firebase keys are missing or set to placeholder. Social login is disabled.");
}

export { auth, googleProvider, githubProvider, isConfigured };
