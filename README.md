# Augmented Algorithm: Generating Interactive Algorithm Visualizations from Static Textbook Pseudocode

Augmented Algorithm is a LLM-integrated algorithm visualization tool that transforms static algorithms in textbooks into executable code and dynamic visualizations.

![System Walkthrough](docs/images/system-walkthrough.png)

## Technology Stack

| Category          | Technology Stack                                                |
| ----------------- | --------------------------------------------------------------- |
| Frontend          | TypeScript, Next.js, React.js, D3.js                            |
| Backend           | Python, JavaScript, FastAPI, LangGraph, Google Cloud Vision API |
| Infrastructure    | Amazon EC2, AWS Lambda, Vercel                                  |
| Database          | PostgreSQL                                                      |
| Environment setup | Docker                                                          |
| Design            | Lucid                                                           |
| Others            | Stylelint, ESLint, Prettier                                     |

## Infrastructure

![Infrastructure](docs/images/infra-architecture.png)

## System Architecture

![System Architecture](docs/images/system-architecture.png)

## Getting Started

Follow the steps below to set up the development environment for **Augmented Algorithm**.

---

### 1. Clone the Repository

This repository contains both parts of the system:

- `frontend/`: Next.js frontend
- `backend+worker/`: FastAPI backend and visualization workers (Docker Compose)

```bash
git clone <repository-url>
cd Augmented-Algorithm
```

---

### 2. Configure Frontend Environment Variables

In the `frontend/` directory, copy `.env.example` to `.env.local`.

```bash
cd frontend
cp .env.example .env.local
```

Main environment variables.

| Variable                     | Example Value                                                       | Description                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `JAVASCRIPT_WORKER_ENDPOINT` | `http://localhost:9000/2015-03-31/functions/function/invocations`   | Endpoint for the JavaScript visualization worker                                                                |
| `PYTHON_WORKER_ENDPOINT`     | `http://localhost:9100/2015-03-31/functions/function/invocations`   | Endpoint for the Python visualization worker                                                                    |
| `FASTAPI_ENDPOINT`           | `http://localhost:8000`                                             | Backend FastAPI server endpoint                                                                                 |
| `DATABASE_URL`               | `postgresql://postgres:postgres@localhost:5432/augmented_algorithm` | Your database connection string                                                                                 |
| `IMAGE_REMOTE_ORIGINS`       | `http://localhost:9010`                                             | Comma-separated origins of the image storage that `next/image` may load from (default: `http://localhost:9010`) |

---

### 3. Configure Backend Environment Variables

In the `backend+worker/` directory, copy `.env.example` to `.env`.

```bash
cd backend+worker
cp .env.example .env
```

Main environment variables.

| Variable               | Example Value         | Description                                                                                                                 |
| ---------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`    | `sk-random-key`       | API key for the Anthropic (Claude) API                                                                                      |
| `ANTHROPIC_MODEL`      | `claude-sonnet-5-5`   | Claude model ID for generating and fixing algorithm code and visualization code (default: `claude-sonnet-5-5`)              |
| `OPENAI_API_KEY`       | `sk-proj-key`         | API key for the OpenAI API                                                                                                  |
| `OPENAI_MODEL`         | `gpt-5.4-nano`        | OpenAI model ID for extracting pseudocode from OCR results and selecting the visualization method (default: `gpt-5.4-nano`) |
| `GOOGLE_CLOUD_PROJECT` | `augmented-algorithm` | The name of the google cloud project to use cloud vision api                                                                |
| `LANGSMITH_API_KEY`    | `lsv2-key`            | (Optional) API key for LangSmith tracing                                                                                    |

If `ANTHROPIC_MODEL` or `OPENAI_MODEL` is unset or empty, the default model is used.

---

### 4. Create Google Cloud Service Account Key

Before creating a service account key, you need to have a Google Cloud project. If you don’t have one yet, create a project named augmented-algorithm (or use an existing project), then select it in the Google Cloud Console.

#### Create a Service Account Key (Google Cloud Console)

1. Go to Google Cloud Console and select the augmented-algorithm project.

1. Navigate to IAM & Admin → Service Accounts.

1. Click Create Service Account, give it a name, and create it.

1. Open the created service account, then go to the Keys tab.

1. Click Add Key → Create new key, choose JSON, and download the key file.

1. Enable the API: APIs & Services → Library → Cloud Vision API → Enable.

1. In IAM, grant this service account the minimum required role for Vision (for example, Cloud Vision AI User, or a more restrictive role appropriate for your use case).

1. Place the downloaded JSON file at:
   `backend+worker/secrets/google-application-credentials.json`
   (Docker Compose is already configured to mount this file.)

1. Add your project ID to .env:
   GOOGLE_CLOUD_PROJECT=`<YOUR_PROJECT_ID>`

---

### 5. Start the Backend

Next, in the `backend+worker/` directory, build and start the containers.

```bash
docker compose up --build
```

---

### 6. Run the Frontend

Finally, in the `frontend/` directory, install the dependencies and start the development server:

```bash
npm install
npm run dev
```

The frontend should now be available at:
http://localhost:3000

---

### 7. Stop the Backend

```bash
docker compose down
```

To remove the DB volume too:

```bash
docker compose down -v
```

---

### Changing Backend Environment Variables

The API container reads `.env` only when it is created, so `docker compose restart` does not apply changes. After editing `backend+worker/.env` (for example `ANTHROPIC_MODEL`), recreate only the API container:

```bash
docker compose up -d --force-recreate api
```
