# To-Do List (AWT Practical 10)
Frontend: Netlify | Backend: Render (Node + Express) | Database: Clever Cloud MySQL | Code: GitHub

## A. Run on your laptop
1. Start MySQL in XAMPP. In phpMyAdmin, create a database named `awt_lab`.
2. Open a terminal in the `backend` folder:
   npm install
   node server.js
3. Open http://localhost:3000 in the browser. The tables are created automatically.
   (If your MySQL has a password, set it in the DB_PASS line in server.js. Remove it before pushing to GitHub.)

## B. GitHub
Create a new GitHub repository (todo-app). In the `todo-app` folder:
   git init
   git add .
   git commit -m "To-do app"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/todo-app.git
   git push -u origin main

## C. Database (Clever Cloud)
1. Create an account on clever-cloud.com.
2. Create > an add-on > MySQL > DEV (free) plan.
3. Note the Host, Database name, User, Password and Port from the add-on page.

## D. Backend (Render)
1. render.com > New > Web Service > choose the GitHub repo.
2. Root Directory: backend | Build Command: npm install | Start Command: node server.js | Plan: Free
3. Environment variables:
   DB_HOST, DB_NAME, DB_USER, DB_PASS, DB_PORT (values from Clever Cloud)
   SESSION_SECRET (any long random text)
4. Deploy. The logs should show "Server running". Copy your app URL.

## E. Frontend (Netlify)
1. In `frontend/_redirects`, replace YOUR-APP-NAME with your Render app name, then:
   git add .
   git commit -m "Add backend URL"
   git push
2. netlify.com > Add new project > Import from GitHub > choose the repo.
3. Base directory: frontend | Build command: leave empty | Publish directory: frontend
4. Deploy. The Netlify link is your website.

## For the exam: flow
Button click -> function in app.js -> fetch() -> route in server.js -> MySQL query -> JSON response -> screen update

| Function | Route | Logic |
|---|---|---|
| register() | POST /api/register | Validates input, bcrypt hashes the password, then INSERTs the user. |
| login() | POST /api/login | SELECTs the user, bcrypt.compare checks the password, then a session and cookie are created. |
| logout() | POST /api/logout | session.destroy ends the session and clearCookie removes the cookie. |
| checkLogin() | GET /api/me | If a session exists, the to-do box is shown, otherwise the login box. |
| showTasks() | GET /api/todos | SELECTs only the logged-in user's tasks and builds the list using the DOM. |
| addTask() | POST /api/todos | INSERTs a new task. |
| toggleTask() | PUT /api/todos/:id | Sends done = true/false when the checkbox is ticked or unticked, then UPDATEs the task. |
| editTask() | PUT /api/todos/:id | Gets the new text from a prompt and UPDATEs the task. |
| deleteTask() | DELETE /api/todos/:id | DELETEs the task after a confirm. |

- requireLogin: middleware that returns a 401 error if the user is not logged in.
- `?` placeholders: prevent SQL injection.
- `user_id = ?`: one user cannot edit or delete another user's task.
- `_redirects`: Netlify forwards /api requests to Render, so the cookie stays same-site.
- Remember me: the username is stored in a 7-day cookie, never the password.

## Things to note
- The Render free service goes to sleep, so the first request will be slow. Open the site before a demo.
- When the server restarts, the in-memory sessions are cleared and you have to login again.