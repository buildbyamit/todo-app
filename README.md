# To-Do List (AWT Practical 10)
Frontend: Netlify | Backend: Render (Node + Express) | Database: Clever Cloud MySQL | Code: GitHub

## A. Laptop pe run karna
1. XAMPP me MySQL start karo. phpMyAdmin me `awt_lab` naam ka database banao.
2. `backend` folder me terminal kholo:
   npm install
   node server.js
3. Browser me http://localhost:3000 kholo. Tables apne aap ban jati hain.
   (Agar tumhare MySQL me password hai, to server.js me DB_PASS wali line me likho. GitHub pe push karne se pehle hata dena.)

## B. GitHub
GitHub pe naya repository banao (todo-app). `todo-app` folder me:
   git init
   git add .
   git commit -m "To-do app"
   git branch -M main
   git remote add origin https://github.com/TUMHARA-USERNAME/todo-app.git
   git push -u origin main

## C. Database (Clever Cloud)
1. clever-cloud.com pe account banao.
2. Create > an add-on > MySQL > DEV (free) plan.
3. Add-on page se Host, Database name, User, Password, Port note karo.

## D. Backend (Render)
1. render.com > New > Web Service > GitHub repo chuno.
2. Root Directory: backend | Build Command: npm install | Start Command: node server.js | Plan: Free
3. Environment variables:
   DB_HOST, DB_NAME, DB_USER, DB_PASS, DB_PORT (Clever Cloud wali values)
   SESSION_SECRET (koi bhi lamba random text)
4. Deploy. Logs me "Server running" dikhna chahiye. Apna URL copy karo.

## E. Frontend (Netlify)
1. `frontend/_redirects` me YOUR-APP-NAME ki jagah Render wala naam likho, phir:
   git add .
   git commit -m "Add backend URL"
   git push
2. netlify.com > Add new project > Import from GitHub > repo chuno.
3. Base directory: frontend | Build command: khali | Publish directory: frontend
4. Deploy. Netlify wala link hi tumhari website hai.

## Exam ke liye: flow
Button click -> app.js ka function -> fetch() -> server.js ka route -> MySQL query -> JSON response -> screen update

| Function | Route | Logic |
|---|---|---|
| register() | POST /api/register | Input check hota hai, bcrypt password ko hash karta hai, phir INSERT hota hai. |
| login() | POST /api/login | User SELECT hota hai, bcrypt.compare password milata hai, phir session aur cookie bante hain. |
| logout() | POST /api/logout | session.destroy session khatam karta hai aur clearCookie cookie hatata hai. |
| checkLogin() | GET /api/me | Session hai to to-do box dikhta hai, warna login box. |
| showTasks() | GET /api/todos | Sirf logged-in user ke tasks SELECT hote hain aur DOM se list banti hai. |
| addTask() | POST /api/todos | Naya task INSERT hota hai. |
| editTask() | PUT /api/todos/:id | prompt se naya text lete hain aur UPDATE karte hain. |
| deleteTask() | DELETE /api/todos/:id | confirm ke baad DELETE hota hai. |

- requireLogin: middleware hai, bina login ke 401 error deta hai.
- `?` placeholders: SQL injection rokte hain.
- `user_id = ?`: ek user dusre ka task edit ya delete nahi kar sakta.
- `_redirects`: Netlify /api requests Render pe bhejta hai, isliye cookie same site ki rehti hai.
- Remember me: username 7 din ki cookie me rehta hai, password nahi.

## Dhyan rakho
- Render free service so jati hai, pehli request slow hogi. Demo se pehle site khol lo.
- Server restart hone pe session memory khali hoti hai, dobara login karna padega.
