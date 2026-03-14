# Birthday Reminder Service

This project is a backend application that stores user data and includes a worker to send a "Happy Birthday" message to users at 9 AM in their local time zones on their birthdays.

## Technology Stack
- **Backend**: Node.js with Express and TypeScript
- **Database**: MongoDB (Mongoose)
- **Worker**: `node-cron`
- **Containerization**: Docker & Docker Compose
- **Testing**: Jest

## Assumptions & Design Decisions
- **Worker approach**: Used `node-cron` to schedule a task that runs at the top of every hour (`0 * * * *`). The worker checks all distinct timezones from the database, determines if the current hour in that timezone is exactly 9:00 AM, and if so, retrieves users whose birthday matches the current day/month. This ensures high efficiency and accuracy without double-sending or skipping timezones.
- **Email Simulation**: Instead of integrating a third-party API, the worker simulates the email by printing a log to the console: `[EMAIL SIMULATION] To: ...`.
- **Validation**: Added basic string and email validation in the controller and used Mongoose schema requirements. Timezones are validated using Luxon's `isValid` check.
- **Architecture**: Separated logic into Controllers, Services, and Repositories (Domain-Driven Design / Clean Architecture), keeping the `User` logic isolated and testable.

## Running the Application

### Using Docker Compose (Recommended)
You can start both the Node.js application and MongoDB using `docker-compose`.

1. Make sure Docker and Docker Compose are installed.
2. Build and run the containers:
   ```bash
   docker-compose up --build
   ```
This will start:
- MongoDB on port `27017`
- The API Server on port `3000` (`api` service)
- The Worker / Cron Scheduler (`worker` service)

### Running Locally without Docker
If you have MongoDB running locally on port `27017`:
1. Install dependencies: `npm install`
2. Start the API server: `npm run dev:api`
3. Start the worker: `npm run dev:scheduler`

## API Examples

### 1. Create a User
**POST** `http://localhost:3000/api/user`
```json
{
  "name": "John Doe",
  "email": "johndoe@example.com",
  "birthday": "1990-12-25",
  "timezone": "America/New_York"
}
```

### 2. Get User by ID
**GET** `http://localhost:3000/api/user/:id`

### 3. Update User
**PUT** `http://localhost:3000/api/user/:id`
```json
{
  "name": "John Doe Updated",
  "timezone": "Europe/London"
}
```

### 4. Delete User
**DELETE** `http://localhost:3000/api/user/:id`

## Running Tests
Run the unit test suite with:
```bash
npm run test
```
The tests cover User Creation and Validation, as well as the Timezone utility and the Cron service worker.
