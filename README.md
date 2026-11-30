Attendance API - Project Files
This project is a REST API for managing faculty attendance. It is made with Node.js, Express.js and MongoDB. Below is a short explanation of the files used in the project and the work done in each one.
1. Server (server.js)
What it does: This is the main file. It runs the API and handles requests from the user.

Details: The file sets up Express and allows the application to read JSON data sent in requests. It also connects to MongoDB using Mongoose. The routes for faculty registration, login and attendance are written here.

The registration route saves a new faculty member after checking the required details. Before saving the password, it uses bcrypt to create a hashed version. The login route checks the email and password and returns a JWT token when the details are correct.

There are also routes to mark attendance, see today's attendance, search attendance by date or date range, and view the logged-in faculty member's attendance history. The attendance routes use the authentication middleware. The server uses port 5000 by default, unless another port is set in the environment variables.
2. Authentication Middleware (middleware/auth.js)
What it does: This file checks the login token before allowing access to protected routes.

Details: When a request is sent to a protected route, this file checks the Authorization header. The token must be sent in the Bearer <token> format. It verifies the token using the JWT secret and then finds the faculty member in MongoDB.

If the token is valid and the faculty member exists, the faculty details are added to req.faculty, and the request moves to the route. If the token is missing, invalid or expired, access is denied.
3. Faculty Model (models/Faculty.js)
What it does: This file describes the details saved for each faculty member in MongoDB.

Details: The faculty schema contains the name, email, password and department fields. Name, email and password are required. Each email must be unique, and it is saved in lowercase. The department is set to General if no department is provided.

The password field stores the hashed password created during registration, not the original password. The schema also uses timestamps to keep track of when a record is created and updated.
4. Attendance Model (models/Attendance.js)
What it does: This file defines how an attendance record is stored.

Details: Each record contains the faculty reference, attendance date, status and check-in time. The date is stored in YYYY-MM-DD format. The status can be Present, Absent or Leave, and its default value is Present.

The check-in time is set to the current date and time by default. A unique index is created using the faculty reference and date, so the same faculty member cannot have more than one attendance record for the same day.
5. Environment Variables (.env)
What it does: This file keeps the settings needed to run the application.

Details: The application reads three values from this file:
- PORT is used to set the port for the server. If it is not provided, the server uses port 5000.
- MONGO_URI contains the connection string for MongoDB.
- JWT_SECRET is used when creating and checking login tokens.
The dotenv package loads these values so they can be used through process.env in the code. The real .env file should not be uploaded to a public GitHub repository because it may contain private connection details and secret keys.
6. Package Configuration (package.json)
What it does: This file contains the project details, the commands used to run it and the packages it needs.

Details: The project name is attendance-api, and server.js is set as its main file. Two commands are available:
- npm start runs the server normally.
- npm run dev runs the server in watch mode, so Node.js restarts it when a file is changed.
The required packages are Express for the API, Mongoose for MongoDB, bcryptjs for password hashing, jsonwebtoken for login tokens and dotenv for loading environment variables.
7. Project Notes (README.md)
What it does: This file gives a short explanation of the project files.

Details: It helps someone looking at the project understand what each file is responsible for and how the main parts are connected.
How the Files Work Together
When the project starts, server.js loads the settings from .env, connects to MongoDB and starts the Express server. The Faculty and Attendance models describe the data stored in the database. When someone logs in, the server creates a token. The auth.js middleware checks that token when the user tries to open an attendance route. After the token is verified, the attendance routes can read or save the required records.
