import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, getDocs, addDoc, deleteDoc, query, where, collection} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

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
let currentUserData = null;

// variable to let user log out 
let logoutBtn = document.getElementById("logout-btn");

// variable to show if user is logged in
let authStatus = document.getElementById("auth-status");

// authenticator and login indicator
onAuthStateChanged(auth, async (user) => {
    // shows user dashboard information
    let dashContent = document.getElementById("dashboard-content");
    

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
        let displayName = currentUserData.username ? currentUserData.username : user.email;
        // display their role next to their name if set
        let roleLabel = currentUserData.role ? ` (${currentUserData.role})` : "";

        // Shows active user info and reveals controls
        authStatus.textContent = `Logged in as ${displayName}${roleLabel}`;
        logoutBtn.style.display = "inline-block";
        dashContent.style.display = "block";

        // load user data into settings form
        populateProfile(currentUserData);

        // load all upcoming meetings for this user from db
        loadUserMeetings();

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
        document.getElementById("desc").value = data.bio;
    } else {
        document.getElementById("desc").value = "";
    }

    if (data.hobby) {
        document.getElementById("hobby").value = data.hobby;
    } else {
        document.getElementById("hobby").value = "";
    }

    if (data.role) {
        let radio = document.querySelector(`input[name="role"][value="${data.role}"]`);
        if (radio) {
            radio.checked = true;
        }
    }
}

    // event listener
    document.getElementById("profile-form").addEventListener("submit", async (e) =>{
       // prevent default submission
       e.preventDefault();
       
    //    stores updated values for user profile info
       let updatedUsername = document.getElementById("name").value.trim();
       let updatedBio = document.getElementById("desc").value.trim();
       let updatedHobby = document.getElementById("hobby").value.trim();
       let userRole = document.querySelector('input[name="role"]:checked');
       let selectedRole = "";
    
        // marks the role that the user has selected or updated
       if (userRole) {
        selectedRole = userRole.value;
       }

    //    error handling try catch block
       try{
        // wait for db to store user fields for updates
        await setDoc(doc(db, "users", currentUser.uid), {
            username: updatedUsername,
            bio: updatedBio,
            hobby: updatedHobby,
            role: selectedRole
         },  {merge: true}); //creates document if missing

        // if users data doesn't exist yet, create empty object and update user info
        if(!currentUserData) currentUserData = {};
        currentUserData.username = updatedUsername;

        // reflects username for logged in user
        authStatus.textContent = `Logged in as ${updatedUsername}`;
        alert("Profile created.");
    } catch(error){
        console.error("Error saving info:", error);
        alert("failed to update:" + error.message);
    }
});





