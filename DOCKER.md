# Run UtsavFest with Docker

The project is packaged as a Docker image for container hosts. Docker Compose
runs the Node.js app and MongoDB locally, and keeps database and event media
files in persistent Docker volumes.

1. Install Docker Desktop (or Docker Engine with the Compose plugin).
2. If you do not already have a local `.env` file, create one:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

3. Edit `.env` and add the real `HTTPSMS_API_KEY`, `HTTPSMS_FROM`, and
   `HTTPSMS_COUNTRY_CODE` values if you want password-reset SMS delivery.
4. Build and start the app:

   ```powershell
   docker compose up --build
   ```

5. Open <http://localhost:3000/login>.

Compose connects the app to its MongoDB service automatically. MongoDB data and
uploaded event media survive container restarts and rebuilds. To stop the
containers, run `docker compose down`. To also permanently remove the saved
database and media, run `docker compose down --volumes`.

The app is available on port 3000. To use a different host port, change the
left side of the `ports` entry in `docker-compose.yml` (for example,
`"8080:3000"`).

## Deploy on Render

The root `render.yaml` is a Blueprint for a free web service. Push the project
to a Git provider, then create a Blueprint in Render and connect the repository.
When prompted, set `MONGODB_URI` to a MongoDB connection string from an external
MongoDB provider (for example, MongoDB Atlas). Configure that database to accept
connections from Render, using a restricted network allowlist when available.

The free Render service uses ephemeral local storage: event photos and other
files under `/app/data/event-content` can be lost when the service restarts or
deploys. This is separate from MongoDB data, which remains in the external
database. For deployments where uploaded files must persist, use a host with a
persistent volume mounted at `/app/data/event-content` or an external file
storage service.

For other container hosts, deploy from the included `Dockerfile`, provide a
MongoDB connection string as `MONGODB_URI`, and let the host supply `PORT`.
The app binds to `0.0.0.0` and reports readiness at `/healthz`; the health
endpoint returns `503` until MongoDB is connected. SMS delivery is optional;
set the `HTTPSMS_*` variables in the host's secret/environment settings if it
is needed.
