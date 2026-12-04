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

// Function to fetch and display all meetings where the user is either the mentee OR the mentor
async function loadUserMeetings() {
    let meetingsList = document.getElementById("meetings-list");
    let aptBadge = document.getElementById("apt-badge");

    try {
        // Appointments where the logged-in user is the mentee
        let menteeQuery = query(collection(db, "appointments"), where("menteeUid", "==", currentUser.uid));
        let menteeSnap = await getDocs(menteeQuery);

        // Appointments where the logged-in user is the mentor
        let mentorQuery = query(collection(db, "appointments"), where("mentorUid", "==", currentUser.uid));
        let mentorSnap = await getDocs(mentorQuery);

    
        // Store all found meetings in a single array
        let allMeetings = [];

        menteeSnap.forEach((docSnap) => {
            let data = docSnap.data();
            allMeetings.push({
                id: docSnap.id,
                perspective: "Mentee",
                mentorUid: data.mentorUid,
                mentorName: data.mentorName,
                menteeUid: data.menteeUid,
                menteeName: data.menteeName,
                hobby: data.hobby,
                date: data.date,
                time: data.time,
                status: data.status
            });
        });

        mentorSnap.forEach((docSnap) => {
            let data = docSnap.data();
            allMeetings.push({
                id: docSnap.id,
                perspective: "Mentor",
                mentorUid: data.mentorUid,
                mentorName: data.mentorName,
                menteeUid: data.menteeUid,
                menteeName: data.menteeName,
                hobby: data.hobby,
                date: data.date,
                time: data.time,
                status: data.status
            });
        });

        // Update the badge counter with total number of upcoming meetings
        aptBadge.textContent = allMeetings.length;

        // If user has no meetings, show a placeholder message
        if (allMeetings.length === 0) {
            meetingsList.innerHTML = "<p>No upcoming meetings scheduled.</p>";
            return;
        }

        // Build HTML for each meeting card
        let meetingsHTML = "";
        for (let meeting of allMeetings) {
            // Show the other person's name depending on whether current user is mentor or mentee
            let partnerLabel = "";
            if (meeting.perspective === "Mentee") {
                partnerLabel = `Mentor: ${meeting.mentorName}`;
            } else {
                partnerLabel = `Mentee: ${meeting.menteeName}`;
            }

            // Use the meeting hobby if it exists, otherwise default to "General Session"
            let sessionHobby = "General Session";
            if (meeting.hobby) {
                sessionHobby = meeting.hobby;
            }

            meetingsHTML += `
                <div class="meeting-card">
                    <h4>${sessionHobby} (${meeting.perspective} Session)</h4>
                    <p><strong>${partnerLabel}</strong></p>
                    <p>Date: ${meeting.date} at ${meeting.time}</p>
                    <button type="button" class="cancel-apt-btn" data-id="${meeting.id}">Cancel Meeting</button>
                </div>
            `;
        }

        meetingsList.innerHTML = meetingsHTML;
    } catch (error) {
        console.error("Error loading meetings:", error);
        meetingsList.innerHTML = "<p>Error loading meetings.</p>";
    }
}

// Listen for clicks on "Cancel Meeting" buttons inside #meetings-list
document.getElementById("meetings-list").addEventListener("click", async (e) => {
    if (e.target.classList.contains("cancel-apt-btn")) {
        let aptId = e.target.getAttribute("data-id");
        try {
            // Delete the appointment document from Firestore and reload the list
            await deleteDoc(doc(db, "appointments", aptId));
            alert("Meeting canceled.");
            loadUserMeetings();
        } catch (error) {
            console.error("Error canceling meeting:", error);
            alert("Could not cancel meeting: " + error.message);
        }
    }
});

// listen for manual meeting form submission
document.getElementById("apt-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    // get form values
    let otherPerson = document.getElementById("apt-user").value.trim();
    let date = document.getElementById("apt-date").value;
    let time = document.getElementById("apt-time").value;

    // use username if available, otherwise use the first part of their email
    let myName = currentUser.email.split("@")[0];
    if (currentUserData && currentUserData.username) {
        myName = currentUserData.username;
    }

    // set default values for mentor, mentee, and hobby
    let mentorUid = "manual";
    let mentorName = otherPerson;
    let menteeUid = "manual";
    let menteeName = otherPerson;
    let sessionHobby = "General";

    // assign the logged-in user to either the mentor or mentee spot based on their role
    if (currentUserData.role === "mentor") {
        mentorUid = currentUser.uid;
        mentorName = myName;
    } else if (currentUserData.role === "mentee") {
        menteeUid = currentUser.uid;
        menteeName = myName;
    }

    // use the user's saved hobby if they have one set
    if (currentUserData.hobby) {
        sessionHobby = currentUserData.hobby;
    }

    try {
        // save meeting to database based on user role
        await addDoc(collection(db, "appointments"), {
            mentorUid: mentorUid,
            mentorName: mentorName,
            menteeUid: menteeUid,
            menteeName: menteeName,
            hobby: sessionHobby,
            date: date,
            time: time,
            status: "Scheduled",
            createdAt: new Date()
        });

        // show confirmation to user, clear form, and refresh meetings list
        alert("Meeting scheduled!");
        document.getElementById("apt-form").reset();
        loadUserMeetings();
    } catch (error) {
        // error handling
        console.error("Error scheduling meeting:", error);
        alert("Failed to schedule meeting: " + error.message);
    }
});






