# Task-Flow
# TaskFlow

TaskFlow is a project management website that I made to help manage projects and their tasks in one place.

This is one of the biggest projects I have worked on so far. I started it to learn more about web development and to try building something that uses both frontend and backend technologies.

## What can you do with TaskFlow?

- Create new projects.
- Edit project details.
- Delete projects.
- Add tasks inside projects.
- Mark tasks as completed.
- See project progress.
- Search for projects.
- Filter projects by priority and deadline.
- Sort projects.
- View project deadlines in the calendar.
- Manage application data from settings.

## Technologies I Used

**Frontend:**
- HTML
- CSS
- JavaScript

**Backend:**
- Node.js
- Express.js

**Database:**
- SQLite

## How to Run the Project

You need Node.js and Visual Studio Code installed.

**Step 1: Open the project folder**

Open the Task Flow folder in VS Code.

**Step 2: Open the backend terminal**

```bash
cd Backend
```

**Step 3: Install packages**

```bash
npm install
```

**Step 4: Start the backend**

```bash
npm run dev
```

The backend will run on `http://localhost:3000`.

**Step 5: Open the frontend**

Go to the Frontend folder, right-click `index.html`, and select Open with Live Server.

Now you can use TaskFlow in your browser.

Remember to keep the backend running while using the website.

## How the Project Works

The frontend is where users interact with the website. JavaScript handles the different features and sends requests to the backend.

The backend is made with Node.js and Express.js. It receives requests from the frontend and performs operations on the database.

SQLite is used to store project information. This means the data does not disappear just because the browser is refreshed.

## Some Difficulties I Faced

This project took me quite a lot of time to complete.

At first, I was more familiar with HTML and CSS, but this project required me to work with JavaScript, Node.js, Express.js, APIs, and SQLite too.

Some things were difficult for me, especially connecting the frontend with the backend and making sure the database saved and returned the correct information.

I also faced different problems while making features work together. Sometimes a feature worked on its own but caused problems after connecting it with other parts of the project.

I had to spend a lot of time checking my code, finding mistakes, testing things again, and fixing problems.

The backend and database were especially new learning experiences for me. I did not want to leave the project with buttons that only looked functional, so I tried to make the actual features work too.

## What I Learned

While making TaskFlow, I learned:

- More about JavaScript.
- How Node.js works.
- How to use Express.js.
- How frontend and backend communicate.
- How to create and use an SQLite database.
- How to send API requests.
- How to save, update, and delete data.
- How to find and fix errors.

I still have a lot to learn, but this project helped me understand full-stack development much better.

## Future Plans

There are still things I would like to add in the future, such as user login, multiple accounts, and online database support.

For now, I am happy with what I have built and learned from this project.

