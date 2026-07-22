# Learnify LMS

Learnify is a modern Learning Management System (LMS) designed to facilitate online learning and course management. It features a robust **Spring Boot** backend and a responsive, interactive **React + Vite** frontend styled with **Tailwind CSS**.

---

## Repository Structure

The project is split into two main directories:

- [backend](file:///d:/learnify/backend) - Java Spring Boot API, handling authentication, business logic, file storage, and database communication.
- [frontend](file:///d:/learnify/frontend) - React application powered by Vite, providing the user interface for students, instructors, and administrators.

---

## Security & Secrets

> [!IMPORTANT]
> **Never commit hardcoded secrets or actual `.env` files to version control.**
> Both backend and frontend directories contain `.env.example` templates. Copy these to local `.env` files to configure your environment. The `.env` files are already configured in `.gitignore` to prevent accidental commits.

---

## Backend Setup (Spring Boot)

The backend is built with **Spring Boot 3.x**, **Spring Security (JWT)**, **Spring Data JPA**, and **MySQL**.

### Prerequisites
- **Java Development Kit (JDK) 17** or higher
- **Maven** (optional, wrapper script `mvnw` is included)
- **MySQL Server** running locally or remotely

### Backend Configuration
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Copy the example environment template:
   ```bash
   cp .env.example .env
   ```
3. Edit the newly created `.env` file and replace the placeholder values with your local configuration:
   - `DB_PASSWORD`: Password for your MySQL database user (default username is `root`)
   - `JWT_SECRET`: A secure, high-entropy 256-bit string used for signing JSON Web Tokens (JWT)

*Note: The database `learnify_db` will be automatically created on startup if it does not exist.*

### Run Backend Locally
Run the Spring Boot application using the Maven wrapper:

- **Windows:**
  ```cmd
  mvnw.cmd spring-boot:run
  ```
- **macOS/Linux:**
  ```bash
  ./mvnw spring-boot:run
  ```

The server will start on **`http://localhost:8080`**.

### API Documentation
Once the server is running, you can explore the REST APIs via the Swagger UI at:
- **Swagger Interface:** `http://localhost:8080/swagger-ui/index.html`

---

## Frontend Setup (React + Vite)

The frontend is a single-page application built using **React**, **Vite**, and **Tailwind CSS**.

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**

### Frontend Configuration
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Copy the example environment template:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and verify the backend API endpoint URL:
   - `VITE_BACKEND_URL`: Set to the base URL of your running backend (e.g., `http://localhost:8080`)

### Installation & Run Frontend
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

The application will run locally and print the URL in your console (usually **`http://localhost:5173`**).

---

## Production Build & Deployment

### Build Backend
To package the Spring Boot application into a single runnable JAR:
```bash
cd backend
./mvnw clean package
```
The generated JAR file will be located under `backend/target/backend-0.0.1-SNAPSHOT.jar`.

### Build Frontend
To compile and optimize the frontend assets for production:
```bash
cd frontend
npm run build
```
The optimized build output will be stored in the `frontend/dist/` directory, ready to be hosted on any static hosting provider or served via a reverse proxy (like Nginx).
