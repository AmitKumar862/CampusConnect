# CampusConnect

CampusConnect is a full-stack campus complaint management system. Students report facility issues and track responses. Administrators review requests, assign priorities, update statuses, and inspect campus analytics.

## Features

- Student registration, sign-in, protected workspaces, and session revocation on logout
- Complaint submission with a private PNG, JPEG, or WebP attachment up to 5 MB
- Unique complaint IDs, status and priority badges, searchable lists, and filters
- Student editing and deletion while a complaint is Pending
- Administrator status, priority, and remarks management
- Complaint activity history and administrator responses
- Student directory, live dashboard totals, and interactive reports
- Responsive navigation, form validation, loading states, and notifications

## Stack

React 18, Vite, Tailwind CSS, React Router, Axios, Lucide, Recharts, and React Hot Toast on the frontend. Node.js, Express, JWT, bcrypt, Multer, Mongoose, and MongoDB on the backend.

## Requirements

- Node.js 22 or newer and npm
- MongoDB 7 or 8, locally or via an authorized hosted instance
- A modern browser

## Local setup

Run commands from the repository root.

```sh
npm install
node scripts/configure-local.cjs --demo
```

The configuration script creates `backend/.env` with a random JWT secret and random demo passwords. It leaves existing files unchanged. Review `MONGO_URI` in that file and start MongoDB before continuing. For a non-demo installation, omit `--demo` and configure the required values yourself.

If you already have an environment file, copy `backend/.env.example` only if needed and set a unique random JWT secret of at least 32 characters. Never commit `.env`.

For a local MongoDB installation, start the server using your installed service or run `mongod --dbpath <existing-data-directory> --bind_ip 127.0.0.1`. The default URI is `mongodb://127.0.0.1:27017/campusconnect`.

### Demo accounts

With demo configuration enabled, run

```sh
npm run seed
```

The seed creates a student, an administrator, and three sample complaints if the demo student has no complaints. It preserves existing account passwords. Read the locally generated `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_STUDENT_EMAIL`, and `DEMO_STUDENT_PASSWORD` values in `backend/.env` to sign in. Select the matching role on the login page. New students can also register through the application.

### Portable tools in this workspace on Windows

The local development runtime and database are available under the ignored .tools directory. If Node is not installed globally, add it to the current PowerShell session with

```powershell
$env:Path="$((Get-Location).Path)\.tools\node-v22.18.0-win-x64;$env:Path"
npm.cmd run dev
```

If the local database is stopped, start it in a separate terminal from the repository root with

```powershell
& .\.tools\mongod.exe --dbpath .\.tools\mongodata --bind_ip 127.0.0.1
```

These portable binaries are specific to this workspace. Other installations should use the prerequisites above.

### Run in development

```sh
npm run dev
```

Open http://localhost:5173. The API runs on http://127.0.0.1:5000 and Vite proxies API requests. On Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

Run services separately with `npm run dev -w backend` and `npm run dev -w frontend`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default 5000 |
| `HOST` | API bind address, default 127.0.0.1 |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Private signing secret, at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, default 8h |
| `CLIENT_URL` | Allowed browser origin, default http://localhost:5173 |
| `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD` | Optional administrator seed credentials |
| `DEMO_STUDENT_EMAIL`, `DEMO_STUDENT_PASSWORD` | Optional student seed credentials |

Passwords must be at least 8 characters and at most 72 UTF-8 bytes. The public registration endpoint always creates students. For a production administrator, set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, and ADMIN_DEPARTMENT in the server environment, then run npm run create-admin. Remove the password from the environment after provisioning. This command creates no demo records and refuses to overwrite existing accounts.

## API

All paths below use the `/api` prefix. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Access |
| --- | --- | --- |
| GET | /health | Public |
| POST | /auth/register | Public, student registration |
| POST | /auth/login | Public |
| GET | /auth/me | Authenticated |
| POST | /auth/logout | Authenticated, revokes current token |
| POST | /complaints | Student |
| GET | /complaints/my | Student |
| GET | /complaints/:id | Owner or administrator |
| GET | /complaints/:id/image | Owner or administrator |
| PUT | /complaints/:id | Owner, Pending only |
| DELETE | /complaints/:id | Owner, Pending only |
| GET | /admin/complaints | Administrator |
| PATCH | /admin/complaints/:id/status | Administrator |
| PATCH | /admin/complaints/:id/priority | Administrator |
| PATCH | /admin/complaints/:id/remarks | Administrator |
| GET | /admin/dashboard | Administrator |
| GET | /admin/users | Administrator |

Complaint creation and editing accept JSON or multipart form data with `title`, `description`, `category`, and optional `image`. Editing also accepts `removeImage=true`. Administrator list filters are `category`, `status`, `priority`, and `date` in YYYY-MM-DD UTC format. Patch bodies use `status`, `priority`, or `remarks` respectively. IDs in API paths are MongoDB document IDs. Human-readable complaint IDs appear in the interface.

## Project structure

```text
backend/
  src/config/       Environment and database connection
  src/controllers/  Authentication and complaint operations
  src/middleware/   Authorization and upload validation
  src/models/       MongoDB schemas and indexes
  src/routes/       REST routes
  src/services/     Attachment storage
  src/utils/        Shared constants and errors
  test/             API integration tests
  uploads/          Private attachments
frontend/
  src/components/   Reusable UI and charts
  src/context/      Authentication state
  src/hooks/        Data loading
  src/layouts/      Responsive workspace layout
  src/pages/        Student and administrator screens
  src/services/     API client
  src/utils/        Formatting and options
scripts/            Local configuration and browser smoke test
docs/screenshots/   Demonstration screenshots
```

## Testing

Start MongoDB, then run `npm test`. The integration suite creates and drops a randomly named test database and checks registration, role isolation, uploads, editing, administrator updates, filters, analytics, deletion, and token revocation. It defaults to the local MongoDB server. To use another server, set `MONGO_TEST_URI` in the shell to a connection string with permission to create and drop test databases.

The browser smoke test requires a running development app, seeded demo accounts, and Chrome. Set `CHROME_PATH` to the browser executable if it is not at the default Windows location. Run `node scripts/browser-smoke.cjs`. It exercises submission, administrator updates, reports, and mobile navigation, cleans up its test complaint, and refreshes screenshots. Use only against a local demo environment.

## Build and deployment

```sh
npm ci
npm run build
npm run start
```

The Express server serves the built frontend from `frontend/dist` and provides the API on the same origin. Set production environment variables through your hosting provider, including `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` to the public HTTPS origin, and `HOST=0.0.0.0` when required by the host. Put the service behind HTTPS, restrict database access, and configure backups.

Persist `backend/uploads` on a private writable volume and back it up with MongoDB. Attachments are served through authorized API routes. This implementation uses local disk storage and in-memory authentication rate limiting, so multiple replicas require shared storage and a shared rate-limit store. Keep demo credentials and sample accounts out of production. No public deployment has been performed.

## Screenshots

Screenshots use locally seeded demonstration data.

- [Login](docs/screenshots/login.png)
- [Student dashboard](docs/screenshots/student-dashboard.png)
- [Administrator dashboard](docs/screenshots/admin-dashboard.png)
- [Reports](docs/screenshots/reports.png)

## Verification

See [Test results](docs/TESTING.md) for the checks performed in the development workspace.
