# Campus Lost & Found Portal

A full-stack application built for university campuses to report and claim lost/found items.

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript (Vanilla ES6)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Real-Time Chat:** Socket.IO
- **File Uploads:** Multer (Local storage)
- **Authentication:** JWT & Bcryptjs

## Project Structure
```text
/backend
  ├── controllers/
  ├── middleware/
  ├── models/
  ├── routes/
  ├── socket/
  ├── server.js
  └── package.json

/frontend
  ├── index.html (Login/Register)
  ├── dashboard.html
  ├── listings.html
  ├── profile.html
  ├── chat.html
  ├── style.css
  └── js/
      ├── app.js
      ├── auth.js
      ├── dashboard.js
      ├── listings.js
      ├── profile.js
      └── chat.js
```

## Setup Instructions

### 1. Prerequisites
- Node.js installed (v16+)
- MongoDB installed locally OR a MongoDB Atlas connection string.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Make sure the `.env` file exists with these values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/campus-lost-found
   JWT_SECRET=supersecretjwtkeyforcampus
   ```
   *(If you use MongoDB Atlas, replace the URI above)*
4. Start the server:
   ```bash
   npm start
   ```

### 3. Frontend Setup
The frontend doesn't require a build process. You can use any lightweight local web server to serve the frontend files.

**Using VS Code Live Server (Recommended):**
1. Open the project folder in VS Code.
2. Right-click on `frontend/index.html` and select **"Open with Live Server"**.

**Using Node `serve`:**
1. Open another terminal in the `frontend` directory.
2. Run `npx serve` and open the URL provided (usually `http://localhost:3000`).

### 4. Testing the App
1. Register a new user (USN format must be valid, e.g. `1VI25CS124`).
2. Login with the registered credentials.
3. Post an item in the "Listings" tab.
4. To test chat, open an incognito window, register a second user, and click "Claim Item" on the first user's post!
