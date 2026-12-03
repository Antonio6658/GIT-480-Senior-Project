import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getAuth, signInWithCustomToken, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

// firebase data config for project
const firebaseConfig = {
  apiKey: "AIzaSyDOX6AvsgG-eIW6C9630oSY-2_ZZYK5bG0",
  authDomain: "git480seniorproject.firebaseapp.com",
  projectId: "git480seniorproject",
  storageBucket: "git480seniorproject.firebasestorage.app",
  messagingSenderId: "986353334925",
  appId: "1:986353334925:web:c72e8ba96560417cbd40c4",
  measurementId: "G-EFHRP9N4TQ"
};

// variables for app, authentication and database
let app = initializeApp(firebaseConfig);
let auth = getAuth(app);
let db = getFirestore(app);

// user variables for holding user data
let currentUser = null;
let userData = null;

// authenticator and login indicator
onAuthStateChanged(auth, async (user) => {
    // variable to show if user is logged in
    let authStatus = document.getElementById("auth-status");
    // shows user dashboard information
    let dashContent = document.getElementById("dashboard-content");
    // variable to let user log out 
    let logoutBtn = document.getElementById("logout-btn");

// when user is verified store session and load profile
    if (user){
        currentUser = user;
        let userSnap = await getDoc(doc(db, "users", user.uid));
        
        // fill dashboard with user data if exists, otherwise is empty
        if (userSnap.exists()) {
            currentUserData = userSnap.data();
        } else{
            currentUserData = {};
        }

        // use username if Active, will show email if no username set.
        let displayName;
        if(currentUserData.username) {
            displayName = currentUserData.username;
        } else{
            displayName = user.email;
        }

        // Shows active user info and reveals controls
        authStatus.textContent = `Logged in as ${displayName}`;
        authStatus.classList.add("logged-in-badge");
        logoutBtn.style.display = "inline-block";
        dashContent.style.display = "block";

        // load user data into page
        populateProfile(currentUserData);
        loadMessages();
        loadAppointments();
    } else{
        // redirect users to the login page if not verified
        window.location.href = "login.html";
    }
});

// sign out the user when the logout button is clicked

logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "login.html";
});

function populateProfile(data){

    // fill the profile form inputs with user data
    if (data.username) {
        document.getElementById("name").value = data.username;
    } else {
        document.getElementById("name").value = "";
    }

    if (data.bio) {
        document.getElementById("name").value = data.bio;
    } else {
        document.getElementById("name").value = "";
    }

    if (data.hobby) {
        document.getElementById("name").value = data.hobby;
    } else {
        document.getElementById("name").value = "";
    }

    if (data.role) {
        let radio = document.querySelector(`input[name="role][value="${data.role}"]`);
        if (radio) {
            radio.checked = true;
        }
    }
}
