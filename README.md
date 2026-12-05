# GchatNews

GchatNews is a full-stack news portal. The React/Vite frontend lives in `client/`; the Node.js API and MongoDB connection live in `server/`. News requests use GNews, and digest preferences are stored in MongoDB's `digest_preferences` collection.

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB Server running locally, or a MongoDB Atlas connection string
- A GNews API key

## Connect MongoDB Compass and GchatNews

1. Open MongoDB Compass and connect to your MongoDB server. For a local installation, use `mongodb://127.0.0.1:27017`.
2. Create a database named `GchatNews` if you have not already. The API creates the `digest_preferences` collection and a unique index on `phone` when it starts.
3. In `server/.env`, set the same server URI and database name:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/GchatNews
   MONGODB_DB=GchatNews
   ```

   For MongoDB Atlas, replace `MONGODB_URI` with the connection string copied from Atlas. Keep the username/password in this ignored `.env` file; do not put it in client files or commit it.

4. Start the API from a terminal:

   ```sh
   cd server
   npm install
   npm run dev
   ```

   Wait for `MongoDB connected to database: GchatNews` in the terminal.

5. In another terminal, start the frontend:

   ```sh
   cd client
   npm install
   npm run dev
   ```

6. Open the Vite URL, go to **WhatsApp Digest**, choose topics, enter a phone number with country code, select a time, and save. In Compass, refresh `GchatNews` → `digest_preferences` to see the saved document.

The API health endpoint is `/api/health`. It reports `database: connected` when the backend is running.

## Project layout

- `client/` — React application, Vite configuration, and frontend assets.
- `server/` — Node.js API, MongoDB driver, and GNews integration.
- `server/.env` — local secrets and connection URI; ignored by Git.
- `server/.env.example` — safe environment-variable template.

WhatsApp delivery still needs a messaging provider and its credentials; saving digest preferences does not send messages yet.
