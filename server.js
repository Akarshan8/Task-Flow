
// TaskFlow Backend

console.log("Starting TaskFlow Server...");

// Importing required modules

const express = require("express");
const { DatabaseSync } = require("node:sqlite");

// Creating Express application

const app = express();

// Setting the server port

const PORT = 3000;

// Using JSON data

app.use(express.json());

// Allowing frontend to communicate with backend

app.use(function(req, res, next) {

    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }

    next();

});

// Connecting to SQLite database

const db = new DatabaseSync("taskflow.db");

// Creating projects table

db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        priority TEXT,
        deadline TEXT,
        tasks TEXT DEFAULT '[]'
    )
`);

// Checking server

app.get("/", function(req, res) {

    res.send("TaskFlow Server is Running!");

});

// Checking API

app.get("/api/health", function(req, res) {

    res.json({
        message: "TaskFlow API is working!",
        status: "Success"
    });

});

// Getting all projects

app.get("/api/projects", function(req, res) {

    const projects = db.prepare(
        "SELECT * FROM projects ORDER BY id ASC"
    ).all();

    // Converting saved tasks into JavaScript arrays

    projects.forEach(function(project) {
        project.tasks = JSON.parse(project.tasks);
    });

    res.json(projects);

});

// Creating a new project

app.post("/api/projects", function(req, res) {

    const { name, description, priority, deadline } = req.body;

    // Checking project name

    if (!name || typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Project name is required."
        });
    }

    // Saving project in database

    const result = db.prepare(`
        INSERT INTO projects (name, description, priority, deadline)
        VALUES (?, ?, ?, ?)
    `).run(
        name.trim(),
        description || "",
        priority || "Medium",
        deadline || ""
    );

    res.status(201).json({
        message: "Project created successfully!",
        id: Number(result.lastInsertRowid)
    });

});

// Updating a project

app.put("/api/projects/:id", function(req, res) {

    const { name, description, priority, deadline, tasks } = req.body;

    // Checking project name

    if (!name || typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Project name is required."
        });
    }

    // Updating project in database

    const result = db.prepare(`
        UPDATE projects
        SET name = ?, description = ?, priority = ?, deadline = ?, tasks = ?
        WHERE id = ?
    `).run(
        name.trim(),
        description || "",
        priority || "Medium",
        deadline || "",
        JSON.stringify(Array.isArray(tasks) ? tasks : []),
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Project not found."
        });
    }

    res.json({
        message: "Project updated successfully!"
    });

});

// Deleting one project

app.delete("/api/projects/:id", function(req, res) {

    const result = db.prepare(
        "DELETE FROM projects WHERE id = ?"
    ).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Project not found."
        });
    }

    res.json({
        message: "Project deleted successfully!"
    });

});

// Deleting all projects

app.delete("/api/projects", function(req, res) {

    // Removing all projects

    db.prepare("DELETE FROM projects").run();

    // Resetting project ID counter

    db.prepare(
        "DELETE FROM sqlite_sequence WHERE name = 'projects'"
    ).run();

    res.json({
        message: "All projects deleted successfully!"
    });

});

// Starting server

app.listen(PORT, function() {

    console.log("Server is running on port " + PORT);

});
