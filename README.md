<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/78366d11-463f-42e1-9743-931c08f943b2

## Run Locally

**Prerequisites:**  Node.js, Python 3.9+

This app has two backend pieces:
1. The **Node/Express + Vite server** (`server.ts`) — serves the frontend, the REST API, and the Gemini-powered chatbot/retention-plan text. All application data (employees, users, departments, audit logs, tasks, notifications) is stored in a local **SQLite database** at `server/data/hr_analytics.db` (auto-created and seeded with 1,000 employees on first run — see `server/db.ts`).
2. The **Python Flask ML microservice** (`ml_service/`) — hosts the actual scikit-learn Logistic Regression and Decision Tree models used for attrition prediction. The Node server calls it over HTTP for every prediction and automatically falls back to a JS heuristic if it isn't running.

### 1. Node server

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key (optional — the app runs in mock mode without it)
3. Run the app:
   `npm run dev`

### 2. Python ML service

From the project root:

```bash
npm run ml:setup   # pip install -r ml_service/requirements.txt
npm run ml:train   # generates synthetic data + trains the models (one-time, or whenever you want to retrain)
npm run ml:serve   # starts the Flask API on http://localhost:5001
```

Run `npm run ml:serve` and `npm run dev` in two separate terminals (or use the **"Start Full App (Node + ML Service)"** task in VS Code — see `.vscode/tasks.json` — which launches both together).

See [`ml_service/README.md`](ml_service/README.md) for details on the model training pipeline and API.
