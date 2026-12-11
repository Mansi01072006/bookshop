# Book Shop Management

The app uses a Node.js API to read and update the existing MySQL database named
`book_manag`. It does not create tables, seed sample records, or clear existing data.

## Setup

1. Install Node.js and MySQL.
2. Copy `.env.example` to `.env` and set the MySQL host, port, username, and password.
   Keep `.env` private; it is excluded from Git.
3. Ensure the database is named `book_manag` and contains the existing book-shop
   tables. The API maps the app's display fields to the database's lowercase
   column names and validates the expected columns before starting.
4. Run `npm install`, then `npm start`.
5. Open `http://localhost:3000`.

If the schema does not match, the server stops with an error and does not alter
the database.
The API binds to localhost by default and uses the database account configured in
`.env`; prefer an account without database schema modification privileges.
