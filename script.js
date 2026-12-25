
// TaskFlow JavaScript

console.log("TaskFlow is running!");

// Backend API address

const API_URL = "http://localhost:3000/api/projects";

// Storing projects

let projects = [];

// Checking which project is being edited

let editingProject = null;

// Getting the HTML elements

const newProjectButton = document.getElementById("new-project-btn");
const projectContainer = document.getElementById("projects-container");

const totalProjects = document.getElementById("total-projects");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const overallProgress = document.getElementById("overall-progress");

const searchProjectInput = document.getElementById("search-project");
const priorityFilter = document.getElementById("priority-filter");
const deadlineFilter = document.getElementById("deadline-filter");
const sortProjects = document.getElementById("sort-projects");

// Getting project form elements

const projectFormContainer = document.getElementById("project-form-container");
const cancelProjectButton = document.getElementById("cancel-project-btn");

const projectForm = document.getElementById("project-form");
const projectNameInput = document.getElementById("project-name");
const projectDescriptionInput = document.getElementById("project-description");
const projectPriorityInput = document.getElementById("project-priority");
const projectDeadlineInput = document.getElementById("project-deadline");
const saveProjectButton = document.getElementById("save-project-btn");

// Getting delete modal elements

const deleteModal = document.getElementById("delete-modal");
const cancelDeleteButton = document.getElementById("cancel-delete-btn");
const confirmDeleteButton = document.getElementById("confirm-delete-btn");

// Storing the project waiting to be deleted

let projectToDelete = null;
// Loading projects from the database

async function loadProjects() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load projects.");
        }

        projects = await response.json();

        showProjects();

    } catch (error) {

        console.log("Error loading projects:", error);

        projectContainer.innerHTML = `
            <div class="empty-message">
                <h3>Unable to load projects</h3>
                <p>Check that the TaskFlow backend is running.</p>
            </div>
        `;

    }

}

// Saving project changes to the database

async function updateProject(project) {

    try {

        const response = await fetch(API_URL + "/" + project.id, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(project)

        });

        if (!response.ok) {
            throw new Error("Could not update project.");
        }

        await loadProjects();

        return true;

    } catch (error) {

        console.log("Error updating project:", error);
        alert("Could not save changes. Please try again.");

        await loadProjects();

        return false;

    }

}

// Showing projects on the page

function showProjects() {

    const searchText = searchProjectInput.value.toLowerCase();

    const selectedPriority = priorityFilter.value;
    const selectedDeadline = deadlineFilter.value;

    // Filtering projects

    const filteredProjects = projects.filter(function(project) {

        const matchesSearch = project.name.toLowerCase().includes(searchText);

        const matchesPriority = selectedPriority === "All" ||
            (project.priority || "Medium") === selectedPriority;

        let deadlineStatus = "No Deadline";

        if (project.deadline) {

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadlineDate = new Date(project.deadline + "T00:00:00");

            if (deadlineDate < today) {
                deadlineStatus = "Overdue";
            } else if (deadlineDate.getTime() === today.getTime()) {
                deadlineStatus = "Due Today";
            } else {
                deadlineStatus = "Upcoming";
            }

        }

        const matchesDeadline = selectedDeadline === "All" ||
            deadlineStatus === selectedDeadline;

        return matchesSearch && matchesPriority && matchesDeadline;

    });

    // Sorting projects

    const sortedProjects = filteredProjects.slice();

    const priorityOrder = {
        "High": 3,
        "Medium": 2,
        "Low": 1
    };

    if (sortProjects.value === "newest") {

        sortedProjects.sort(function(a, b) {
            return b.id - a.id;
        });

    } else if (sortProjects.value === "oldest") {

        sortedProjects.sort(function(a, b) {
            return a.id - b.id;
        });

    } else if (sortProjects.value === "high") {

        sortedProjects.sort(function(a, b) {
            return (priorityOrder[b.priority] || 2) -
                (priorityOrder[a.priority] || 2);
        });

    } else if (sortProjects.value === "low") {

        sortedProjects.sort(function(a, b) {
            return (priorityOrder[a.priority] || 2) -
                (priorityOrder[b.priority] || 2);
        });

    }

    // Clearing project container

    projectContainer.innerHTML = "";

    // Checking if there are no projects

    if (sortedProjects.length === 0) {

        if (projects.length === 0) {

            projectContainer.innerHTML = `
                <div class="empty-message">
                    <h3>No projects yet</h3>
                    <p>Create your first project to get started.</p>
                </div>
            `;

        } else {

            projectContainer.innerHTML = `
                <div class="empty-message">
                    <h3>No matching projects found</h3>
                    <p>Try changing your search or filters.</p>
                </div>
            `;

        }

    }

    // Displaying projects

    sortedProjects.forEach(function(project) {

        if (!Array.isArray(project.tasks)) {
            project.tasks = [];
        }

        const projectCard = document.createElement("div");
        projectCard.classList.add("project-card");

        // Showing project name

        const projectTitle = document.createElement("h3");
        projectTitle.textContent = project.name;

        // Showing description

        const projectDescription = document.createElement("p");
        projectDescription.textContent =
            project.description || "No description added";

        // Showing priority

        const priorityText = document.createElement("p");
        priorityText.textContent = "Priority: " + (project.priority || "Medium");

        // Showing deadline

        const deadlineText = document.createElement("span");
        deadlineText.classList.add("deadline-status");

        if (project.deadline) {

            deadlineText.textContent = "Deadline: " + project.deadline;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadlineDate = new Date(project.deadline + "T00:00:00");

            if (deadlineDate < today) {

                deadlineText.textContent += " - Overdue";
                deadlineText.classList.add("overdue");

            } else if (deadlineDate.getTime() === today.getTime()) {

                deadlineText.textContent += " - Due Today";
                deadlineText.classList.add("due-today");

            } else {

                deadlineText.textContent += " - Upcoming";
                deadlineText.classList.add("upcoming");

            }

        } else {

            deadlineText.textContent = "No Deadline";
            deadlineText.classList.add("no-deadline");

        }

        projectCard.appendChild(projectTitle);
        projectCard.appendChild(projectDescription);
        projectCard.appendChild(priorityText);
        projectCard.appendChild(deadlineText);

        // Calculating task progress

        let completedTaskCount = 0;

        project.tasks.forEach(function(task) {

            if (task.completed) {
                completedTaskCount++;
            }

        });

        let taskProgress = 0;

        if (project.tasks.length > 0) {
            taskProgress = (completedTaskCount / project.tasks.length) * 100;
        }

        // Creating progress text

        const progressText = document.createElement("p");

        progressText.textContent = "Task Progress: " +
            completedTaskCount + "/" + project.tasks.length;

        // Creating progress bar

        const progressBar = document.createElement("div");
        progressBar.classList.add("progress-bar");

        const progressFill = document.createElement("div");
        progressFill.classList.add("progress-fill");

        progressFill.style.width = taskProgress + "%";

        progressBar.appendChild(progressFill);

        projectCard.appendChild(progressText);
        projectCard.appendChild(progressBar);

        // Creating task container

        const taskContainer = document.createElement("div");
        taskContainer.classList.add("task-container");

        projectCard.appendChild(taskContainer);

        // Creating task input

        const taskInput = document.createElement("input");
        taskInput.type = "text";
        taskInput.placeholder = "Enter a task";

        // Creating add task button

        const addTaskButton = document.createElement("button");
        addTaskButton.textContent = "Add Task";

        taskContainer.appendChild(taskInput);
        taskContainer.appendChild(addTaskButton);

        // Displaying saved tasks

        project.tasks.forEach(function(task) {

            const taskRow = document.createElement("div");
            taskRow.classList.add("task-row");

            const taskCheckbox = document.createElement("input");
            taskCheckbox.type = "checkbox";
            taskCheckbox.checked = task.completed;

            const taskText = document.createElement("span");
            taskText.textContent = task.name;

            const deleteTaskButton = document.createElement("button");
            deleteTaskButton.textContent = "Delete";

            // Deleting a task

            deleteTaskButton.addEventListener("click", async function() {

                const updatedTasks = project.tasks.filter(function(item) {
                    return item !== task;
                });

                project.tasks = updatedTasks;

                await updateProject(project);

            });

            // Completing a task

            taskCheckbox.addEventListener("change", async function() {

                task.completed = taskCheckbox.checked;

                await updateProject(project);

            });

            taskRow.appendChild(taskCheckbox);
            taskRow.appendChild(taskText);
            taskRow.appendChild(deleteTaskButton);

            taskContainer.appendChild(taskRow);

        });

        // Adding a new task

        addTaskButton.addEventListener("click", async function() {

            const taskName = taskInput.value.trim();

            if (taskName === "") {
                alert("Please enter a task name.");
                return;
            }

            project.tasks.push({
                name: taskName,
                completed: false
            });

            await updateProject(project);

        });

        // Creating edit button

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        // Editing a project

        editButton.addEventListener("click", function() {

            editingProject = project;

            projectNameInput.value = project.name;
            projectDescriptionInput.value = project.description || "";
            projectPriorityInput.value = project.priority || "Medium";
            projectDeadlineInput.value = project.deadline || "";

            projectFormContainer.querySelector("h2").textContent = "Edit Project";

            saveProjectButton.textContent = "Update Project";

            projectFormContainer.style.display = "block";

        });

        // Creating delete button

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-project-btn");

        projectCard.appendChild(editButton);
        projectCard.appendChild(deleteButton);

       // Opening delete confirmation modal

       deleteButton.addEventListener("click", function(){

        projectToDelete = project;

        deleteModal.classList.add("show");

        deleteModal.setAttribute("aria-hidden", "false");
       });

        projectContainer.appendChild(projectCard);

    });

    // Counting completed and pending tasks

    let completedCount = 0;
    let pendingCount = 0;
    let totalTasks = 0;

    projects.forEach(function(project) {

        const tasks = Array.isArray(project.tasks) ? project.tasks : [];

        tasks.forEach(function(task) {

            totalTasks++;

            if (task.completed) {
                completedCount++;
            } else {
                pendingCount++;
            }

        });

    });

    // Updating dashboard statistics

    totalProjects.textContent = projects.length;
    completedTasks.textContent = completedCount;
    pendingTasks.textContent = pendingCount;

    let progress = 0;

    if (totalTasks > 0) {
        progress = Math.round((completedCount / totalTasks) * 100);
    }

    overallProgress.textContent = progress + "%";

}

// Opening new project form

newProjectButton.addEventListener("click", function() {

    editingProject = null;

    projectForm.reset();

    projectFormContainer.querySelector("h2").textContent = "Create New Project";

    saveProjectButton.textContent = "Create Project";

    projectFormContainer.style.display = "block";

});

// Searching projects

searchProjectInput.addEventListener("input", function() {
    showProjects();
});

// Filtering by priority

priorityFilter.addEventListener("change", function() {
    showProjects();
});

// Filtering by deadline

deadlineFilter.addEventListener("change", function() {
    showProjects();
});

// Sorting projects

sortProjects.addEventListener("change", function() {
    showProjects();
});

// Closing project form

cancelProjectButton.addEventListener("click", function() {

    editingProject = null;

    projectForm.reset();

    projectFormContainer.querySelector("h2").textContent = "Create New Project";

    saveProjectButton.textContent = "Create Project";

    projectFormContainer.style.display = "none";

});

// Closing modal when clicking outside the popup

deleteModal.addEventListener("click", function(event){

    if (event.target === deleteModal) {
        projectToDelete = null;

        deleteModal.classList.remove("show");

        deleteModal.setAttribute("aria-hidden", "true");
    }
});

// Closing model using Escape key

document.addEventListener("keydown", function(event){

    if (event.key === "Escape" && deleteModal.classList.contains("show")) {

        projectToDelete = null;

        deleteModal.setAttribute("aria-hidden", "true");
    }
});

// Creating or updating a project

projectForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const projectName = projectNameInput.value.trim();
    const projectDescription = projectDescriptionInput.value.trim();
    const projectPriority = projectPriorityInput.value;
    const projectDeadline = projectDeadlineInput.value;

    if (projectName === "") {
        alert("Please enter a project name.");
        return;
    }

    const projectData = {

        name: projectName,
        description: projectDescription,
        priority: projectPriority,
        deadline: projectDeadline,
        tasks: editingProject ? editingProject.tasks : []

    };

    try {

        let response;

        if (editingProject !== null) {

            // Updating existing project

            response = await fetch(API_URL + "/" + editingProject.id, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(projectData)

            });

        } else {

            // Creating new project

            response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(projectData)

            });

        }

        if (!response.ok) {
            throw new Error("Could not save project.");
        }

        editingProject = null;

        // Resetting filters

        searchProjectInput.value = "";
        priorityFilter.value = "All";
        deadlineFilter.value = "All";
        sortProjects.value = "newest";

        // Loading updated projects

        await loadProjects();

        // Closing the form

        projectForm.reset();

        projectFormContainer.querySelector("h2").textContent = "Create New Project";

        saveProjectButton.textContent = "Create Project";

        projectFormContainer.style.display = "none";

    } catch (error) {

        console.log("Error saving project:", error);
        alert("Could not save project. Please try again.");

    }

});

// CLosing delete confirmation modal

cancelDeleteButton.addEventListener("click", function(){

    projectToDelete = null;

    deleteModal.classList.remove("show");

    deleteModal.setAttribute("aria-hidden", "true");
});

// Confirming project deletion

confirmDeleteButton.addEventListener("click", async function() {

    if (projectToDelete === null) {
        return;
    }

    try {
        const response = await fetch(API_URL + "/" + projectToDelete.id, {
            method: "DELETE"
        });
        
        if (!response.ok) {
            throw new Error("Could not delete project.");
        }

        // Clearing selected project

        projectToDelete = null;

        // CLosing the modal

        deleteModal.classList.remove("show");

        deleteModal.setAttribute("aria-hidden", "true");

        // Refreshing projects

        await loadProjects();
    
    } catch (error) {
        console.log("Error deleting project:", error);
        alert("Could not delete project. Please try again.");
    }
    
});
// Loading projects when website opens

loadProjects();
