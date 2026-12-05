import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";



const firebaseConfig = {
  apiKey: "AIzaSyAPpYXXt_MziEVP6PLWuiSBQ6L96eIzk44",
  authDomain: "city-clinic-13f3d.firebaseapp.com",
  projectId: "city-clinic-13f3d",
  storageBucket: "city-clinic-13f3d.firebasestorage.app",
  messagingSenderId: "445909616082",
  appId: "1:445909616082:web:4e70c8edf1ea9a83d4340b",
  measurementId: "G-89GM324HH6"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

console.log("Firebase app initialized:", app.options.projectId);

export { app, db, auth };
