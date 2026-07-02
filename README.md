# Car Parking Record System

A Node.js + Express + MongoDB application for managing car parking records, with search, filters, stats, export, and a polished frontend.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file with:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/car-parking-records
   SEED_EXCEL=false
   ```
3. Start the app:
   ```bash
   npm start
   ```

## Deploy to Render

1. Push this repo to GitHub.
2. Create a MongoDB Atlas cluster and copy the connection string.
3. In Render, create a new Web Service from the GitHub repo.
4. Set the build command to:
   ```bash
   npm install
   ```
5. Set the start command to:
   ```bash
   node server.js
   ```
6. Add environment variables:
   - `MONGODB_URI`: your Atlas connection string
   - `SEED_EXCEL`: `false`

## Notes

- Excel seeding is disabled by default in production to avoid depending on a local desktop file path.
- To seed data locally, set `SEED_EXCEL=true` and point `EXCEL_FILE_PATH` at your workbook.
