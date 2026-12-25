
// TaskFlow Settings JavaScript

console.log("TaskFlow Settings is running!");

// Backend API address

const API_URL = "http://localhost:3000/api/projects";

// Getting the clear data button

const clearDataButton = document.getElementById("clear-data-btn");

// Clearing saved project data

clearDataButton.addEventListener("click", async function() {

    // Asking for confirmation

    const confirmation = confirm(
        "Are you sure you want to delete ALL projects and tasks? This cannot be undone."
    );

    if (!confirmation) {
        return;
    }

    try {

        // Sending request to backend

        const response = await fetch(API_URL, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not clear project data.");
        }

        // Showing success message

        alert("All project data has been cleared!");

    } catch (error) {

        console.log("Error clearing project data:", error);

        alert("Could not clear project data. Check that the backend is running.");

    }

});
