import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getFirestore, doc, addDoc, getDoc, getDocs, collection, where, query} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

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

// listen for auth state change for booking appointments
onAuthStateChanged(auth, async (user) =>{
    // if a user is logged in grab profile info
    if(user) {
        currentUser = user;
        // grab users info from user collection in database
        let userSnap = await getDoc(doc(db, "users", user.uid));
        // if the document exists save the data to currentUserData
        if(userSnap.exists()){
            currentUserData = userSnap.data();
        }
    } else{
        // reset user variables if no one is logged in
        currentUser = null;
        currentUserData = null;
    }
});

// Hobbies object to hold registered hobbies, will add more or change function to be handled on the firebase storage backend. 
let hobbies = [
    {
        title: "Chess",
        image: "images/chess.jpg",
        description: "A two player strategy board game where each player has 16 pieces and the goal of the game is to trap the opponent's king in checkmate.",
        mentors: []
    },
    {
        title: "Gaming",
        image: "images/pcgaming.jpg",
        description: "Using a device to play games on a screen and using a controller or keyboard. PC, Consoles, handheld consoles. Some examples include using a personal computer, Playstation, Switch. Also includes table top games, board games, and any other method of gaming.",
        mentors: []
    },
    {
        title: "Music",
        image: "images/playing-guitar.jpg",
        description: "Using different instruments to create music.",
        mentors: []
    },
    {
        title: "Food",
        image: "images/cooking.jpg",
        description: "A creative method to experiment in the kitchen. Using different flavors and sharing food with others.",
        mentors: []
    },

    {
        title: "Photography",
        image: "images/photography.jpg",
        description: "Capturing images from the world around you. Using a camera to showcase the best of what Earth has to offer.",
        mentors: []
    },

    {
        title: "Woodworking",
        image: "images/woodworking.jpg",
        description: "Using various tools to carve out different art pieces, tables, or any other creation from wood.",
        mentors: []
    },

    {
        title: "Creative",
        image: "images/drawing.jpg",
        description: "Designing artwork through physical or digital means. Including pottery, drawing, painting, and any other method of creative art.",
        mentors: []
    },

    {
        title: "Collecting",
        image: "images/shells.jpg",
        description: "Collecting various items. Whether it be shells, coins, playing cards, or anything collectible.",
        mentors: []
    },

    {
        title: "Exercise",
        image: "images/hiking.jpg",
        description: "Expression by exercising. This can include a wide range of hobbies, such as going to the gym, going on hikes, swimming, or any other physical hobby",
        mentors: []
    }
];

// function to grab all registered mentors from database and add to matching hobbies
async function loadMentors(){
    // try catch block for error handling 
    try{
        // create a query to find all users registered as mentors
        let mentorQuery = query(collection(db, "users"), where("role", "==", "mentor"));
        // store matching documents
        let querySnapshot = await getDocs(mentorQuery);

        // clear existing mentor arrays in each hobby object to prevent duplicates.
        for(let hobby of hobbies){
            hobby.mentors = [];
        }

        // loop through mentor documents 
        querySnapshot.forEach((docSnap) => {
            // extract mentor profile info
            let mentorData = docSnap.data();
            // find hobby object in array that matches mentor hobby
            let matchingHobby = hobbies.find(h => h.title === mentorData.hobby);

            // if a hobby is found add mentor details to that hobby array
            if(matchingHobby) {
                matchingHobby.mentors.push({
                    uid: docSnap.id,
                    // uses mentor username if available, otherwise use default username
                    username: mentorData.username ? mentorData.username : mentorData.email.split("@")[0],
                    // uses mentor bio if available, otherwise set a default bio
                    bio: mentorData.bio ? mentorData.bio : "Available for mentoring sessions."
                });
            }
        });
    }catch (error) {
        console.error("Error loading mentors: ", error);
    }
}

// call function when page loads to have info ready for user
loadMentors();


// variables to store the search input, search button, and results container
let searchInput = document.querySelector(".search-bar input");
let searchButton = document.getElementById("search");
let resultsContainer = document.querySelector(".search-results");

// suggestions drop down variable
let suggestResult = document.querySelector(".suggest");

// function for displaying matching results as user types
function showSuggestions() {
    let userQuery = searchInput.value.toLowerCase().trim();

    // hide if no matches
    if(userQuery === ""){
        suggestResult.innerHTML = "";
        suggestResult.style.display = "none";
        return;
    }
    // blank variable for displaying the drop down suggestion for the user search
    let suggestHTML = "";

    // for loop that searches registered hobbies to show the user one that may match
    for (let hobby of hobbies) {
        if(hobby.title.toLowerCase().includes(userQuery)){
            // shows user matching hobby, added a class to style the div in css
            suggestHTML += `<div class="suggestion">${hobby.title}</div>`;
        }
    }

    // if there is no result hide drop down suggest
    if (suggestHTML === ""){
        suggestResult.innerHTML = "";
        suggestResult.style.display = "none";
    }
    // if one hobby matches, show result to user
    else{
        suggestResult.innerHTML = suggestHTML;
        suggestResult.style.display = "block";
    }
}

// search function declaration
function runSearch(event) {
// prevents the page from refreshing when the search button is clicked
    if (event) event.preventDefault();

    // hide dropdown when search is submitted
    suggestResult.style.display = "none";
    
// trims user input, converts to lowercase, and checks for a blank search block
    let userQuery = searchInput.value.toLowerCase().trim();
    if(userQuery === ""){
        resultsContainer.innerHTML = "<p>Please search for a hobby</p>";
        return;
  }

// temporary holding variable for matching hobbies
    let html = "";

// loops through hobbies and creates html elements for matching titles
    for (let hobby of hobbies) {
    // checks if the hobby title includes user's search query
    if (hobby.title.toLowerCase().includes(userQuery)) {

        // variable to store list for mentors
        let mentorsHTML = "";
        // display placeholder message if no mentors are registered
            if (hobby.mentors.length === 0) {
                mentorsHTML = "<p>No registered mentors for this hobby yet.</p>";
            } else {
                // build an unordered list with each registered mentor name
                mentorsHTML = "<ul>";
                for (let mentor of hobby.mentors) {
                    // store mentor information inside attribute
                    mentorsHTML += `
                        <li>
                            <strong>${mentor.username}</strong> - ${mentor.bio}
                            <button type="button" class="book-mentor-btn" 
                                data-uid="${mentor.uid}" 
                                data-username="${mentor.username}" 
                                data-hobby="${hobby.title}">
                                Book Appointment
                            </button>
                        </li>`;
                }
                mentorsHTML += "</ul>";
            }

            // combine hobby image, title, description and mentor list into a card
        html += `<div class="hobby-card">
            <img src="${hobby.image}" alt="${hobby.title}">
            <div class="hobby-info">
                <h2>${hobby.title}</h2>
                <p>${hobby.description}</p>
                <div class="mentors">
                    <h3>Registered Mentors:</h3>
                    ${mentorsHTML}
                </div>
            </div>
        </div>`;
    }
  }

//   listen for click events inside the search results container
  resultsContainer.addEventListener("click", (event) => {
    // check for booked appointment button
    if(event.target.classList.contains("book-mentor-btn")){
        // verify user is logged in before booking
        if(!currentUser) {
            alert("Please log in to book an appointment.");
            window.location.href ="login.html";
            return;
        }

        // extract mentor id and username and hobby title stored in button
        let mentorUid = event.target.getAttribute("data-uid");
        let mentorName = event.target.getAttribute("data-username");
        let hobbyTitle = event.target.getAttribute("data-hobby");

        // prevent mentors from booking with themselves
        if (mentorUid === currentUser.uid){
            alert("Cannot book with yourself.");
            return;
        }

        // display mentors name and hobby in booking section
        document.getElementById("selected-mentor-name").textContent = mentorName;
        document.getElementById("selected-hobby-name").textContent = hobbyTitle;

        // populate hidden form inputs so they can be submitted to the database later
        document.getElementById("booking-mentor-uid").value = mentorUid;
        document.getElementById("booking-mentor-name").value = mentorName;
        document.getElementById("booking-hobby").value = hobbyTitle;

        // reveal the hidden booking section on the page
        document.getElementById("booking-section").style.display = "block";
    }
});


// displays error message if no hobbies match, otherwise displays hobby info
    if (html === "") {
        resultsContainer.innerHTML = "<p>No hobbies found matching your search.</p>";
    }else {
        resultsContainer.innerHTML = html;
  }
}

// if user clicks suggestion result, fill input and run search function
suggestResult.addEventListener("click", (event) =>{
    if (event.target.classList.contains("suggestion")){
        searchInput.value = event.target.textContent;
        runSearch();
    }
});

// event listener for typing and showing suggestions
searchInput.addEventListener("input", showSuggestions);

// listens for user clicking the search button or pressing enter then runs the function
searchButton.addEventListener("click", runSearch);
searchInput.addEventListener("keyup", (event) => {
    if (event.key === "Enter") runSearch(event);
});

// Hide booking section when cancel button is clicked
document.getElementById("cancel-booking-btn").addEventListener("click", () => {
    document.getElementById("booking-section").style.display = "none";
});

// Save booked appointment
document.getElementById("search-booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    let mentorUid = document.getElementById("booking-mentor-uid").value;
    let mentorName = document.getElementById("booking-mentor-name").value;
    let hobby = document.getElementById("booking-hobby").value;
    let date = document.getElementById("booking-date").value;
    let time = document.getElementById("booking-time").value;

    let menteeName = (currentUserData && currentUserData.username) 
        ? currentUserData.username 
        : currentUser.email.split("@")[0];

    try {
        await addDoc(collection(db, "appointments"), {
            mentorUid: mentorUid,
            mentorName: mentorName,
            menteeUid: currentUser.uid,
            menteeName: menteeName,
            hobby: hobby,
            date: date,
            time: time,
            status: "Scheduled",
            createdAt: new Date()
        });

        alert(`Appointment booked with ${mentorName} for ${hobby} on ${date} at ${time}!`);
        document.getElementById("search-booking-form").reset();
        document.getElementById("booking-section").style.display = "none";
    } catch (error) {
        console.error("Error booking appointment:", error);
        alert("Failed to book appointment: " + error.message);
    }
});
