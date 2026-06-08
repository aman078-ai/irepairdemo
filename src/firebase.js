import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDl_qfpwlQfSx7gbmX3Tu73d58Q96DjKsg",
  authDomain: "irepairme-demo.firebaseapp.com",
  projectId: "irepairme-demo",
  storageBucket: "irepairme-demo.firebasestorage.app",
  messagingSenderId: "465851469237",
  appId: "1:465851469237:web:9e1a8f0e27b1a2b87b9dfc",
  measurementId: "G-D5YME9RZZ5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// NOTE: If you see "Database not found" errors, you need to:
// 1. Go to https://console.firebase.google.com/project/irepairme-demo/firestore
// 2. Click "Create database"
// 3. Choose "Start in test mode"
// 4. Select a region (e.g. asia-south1 for India)
// 5. Click "Enable"
