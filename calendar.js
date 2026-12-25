
// TaskFlow Calendar JavaScript

console.log("TaskFlow Calendar is running!");

// Backend API address

const API_URL = "http://localhost:3000/api/projects";

// Storing projects

let projects = [];

// Getting the calendar container

const calendarContainer = document.getElementById("calendar-container");

// Loading projects from the database

async function loadProjects() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load projects.");
        }

        projects = await response.json();

        // Showing deadlines

        showDeadlines();

    } catch (error) {

        console.log("Error loading projects:", error);

        calendarContainer.innerHTML = `
            <div class="empty-message">
                <h3>Unable to load deadlines</h3>
                <p>Check that the TaskFlow backend is running.</p>
            </div>
        `;

    }

}

// Showing project deadlines

function showDeadlines() {

    // Clearing the container

    calendarContainer.innerHTML = "";

    // Getting projects that have deadlines

    let deadlineProjects = projects.filter(function(project) {
        return project.deadline;
    });

    // Sorting deadlines by date

    deadlineProjects.sort(function(a, b) {
        return new Date(a.deadline) - new Date(b.deadline);
    });

    // Checking if there are no deadlines

    if (deadlineProjects.length === 0) {

        calendarContainer.innerHTML = `
            <div class="empty-message">
                <h3>No deadlines found</h3>
                <p>Create a project and add a deadline to see it here.</p>
            </div>
        `;

        return;

    }

    // Getting today's date

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Displaying each project

    deadlineProjects.forEach(function(project) {

        // Getting the deadline date

        const deadlineDate = new Date(project.deadline + "T00:00:00");

        // Creating project card

        const deadlineCard = document.createElement("div");
        deadlineCard.classList.add("project-card");

        // Creating project title

        const projectTitle = document.createElement("h3");
        projectTitle.textContent = project.name;

        // Creating deadline text

        const deadlineText = document.createElement("p");
        deadlineText.textContent = "Deadline: " + project.deadline;

        // Creating status text

        const statusText = document.createElement("span");
        statusText.classList.add("deadline-status");

        // Checking deadline status

        if (deadlineDate < today) {

            statusText.textContent = "Overdue";
            statusText.classList.add("overdue");

        } else if (deadlineDate.getTime() === today.getTime()) {

            statusText.textContent = "Due Today";
            statusText.classList.add("due-today");

        } else {

            statusText.textContent = "Upcoming";
            statusText.classList.add("upcoming");

        }

        // Adding information to the card

        deadlineCard.appendChild(projectTitle);
        deadlineCard.appendChild(deadlineText);
        deadlineCard.appendChild(statusText);

        // Adding card to calendar

        calendarContainer.appendChild(deadlineCard);

    });

}

// Loading projects when page opens

loadProjects();
