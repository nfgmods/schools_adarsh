import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "boxwood-treat-gs7sz",
  appId: "1:1034700516301:web:182bdc350824177c76f284",
  apiKey: "AIzaSyB27ykyAU5J1XxV8MOfIJq-wAFJvKLrIeY",
  authDomain: "boxwood-treat-gs7sz.firebaseapp.com",
  storageBucket: "boxwood-treat-gs7sz.firebasestorage.app",
  messagingSenderId: "1034700516301",
  measurementId: "",
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app, "ai-studio-eed8c624-bd05-4714-9d14-9bc62c44376a");
const storage = getStorage(app);

export { app, db, storage };
