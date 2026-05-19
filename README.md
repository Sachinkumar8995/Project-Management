# ProjectM - MERN Team Project Management System

ProjectM is a full-stack capstone project built with React, Node.js, Express, MongoDB, Docker, Kubernetes, and GitHub Actions. It supports user registration/login, project CRUD, task CRUD, task status tracking, and a dashboard with workflow metrics.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas or local MongoDB container |
| Containerization | Docker |
| Orchestration | Kubernetes / Minikube |
| CI/CD | GitHub Actions |
| Deployment | Render + Vercel |

## Folder Structure

```text
.
├── client/                 # React frontend
├── server/                 # Express API
├── k8s/                    # Kubernetes manifests
├── .github/workflows/      # GitHub Actions workflow
└── docker-compose.yml
```

## Run Locally Without Docker

Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Start the backend:

```bash
cd server
npm install
npm run dev
```

Start the frontend in a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:5000/api`.

## Run With Docker Compose

```bash
docker compose up --build
```

Docker Compose starts:

- Frontend container on `http://localhost:5173`
- Backend container on `http://localhost:5000`
- MongoDB container on `localhost:27017`
- Persistent Docker volume named `mongo-data`

## API Routes

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Projects:

- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`

Tasks:

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

Protected routes require an `Authorization: Bearer <token>` header.

## Kubernetes With Minikube

Start Minikube:

```bash
minikube start
```

Build local images inside Minikube:

```bash
minikube image build -t projectm-backend:latest ./server
minikube image build -t projectm-frontend:latest ./client
```

Apply the manifests:

```bash
kubectl apply -f k8s/
```

Open the frontend:

```bash
minikube service projectm-frontend
```

Useful checks:

```bash
kubectl get pods
kubectl get svc
kubectl logs deployment/projectm-backend
```

## GitHub Actions CI/CD

The workflow at `.github/workflows/ci-cd.yml` runs on every push to the `main` branch. It builds Docker images, pushes them to Docker Hub, and triggers deployment hooks for Render and Vercel.

Required GitHub secrets:

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`
- `RENDER_DEPLOY_HOOK_URL`
- `VERCEL_DEPLOY_HOOK_URL`

## Deployment Notes

Backend on Render:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`

Frontend on Vercel:

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://your-render-service.onrender.com/api`

MongoDB Atlas:

- Create a free cluster.
- Add the Render outbound IP or allow access for development.
- Add the connection string as `MONGO_URI`.

## Bonus Features Included

- JWT authentication
- Basic role field on users for future role-based access control
- Dark mode toggle
- Persistent MongoDB volume in Docker Compose and Kubernetes PVC
