import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
    projectId: "aura-app-antigravity-123",
    appId: "1:1089973516848:web:a41b09f2937c285b2c0bf5",
    storageBucket: "aura-app-antigravity-123.firebasestorage.app",
    apiKey: "AIzaSyDyG6zFhAFddWJWTOIxgjUP1SU0bIYOAkA",
    authDomain: "aura-app-antigravity-123.firebaseapp.com",
    messagingSenderId: "1089973516848"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Helper function to load data
export const loadDataFromFirebase = async () => {
    const docRef = doc(db, "aura_data", "main");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return docSnap.data();
    }
    return null;
};

// Helper function to save data
export const saveDataToFirebase = async (data: any) => {
    const docRef = doc(db, "aura_data", "main");
    await setDoc(docRef, data, { merge: true });
};
