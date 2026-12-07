# Smart Commerce Buyer PWA

This is the buyer-side Progressive Web App (PWA) for Smart Local Commerce. It allows buyers to scan shop QR codes, place voice/text orders, track their orders, and log expenses.

## Setup

```bash
cd buyer-frontend
npm install
```

Make sure your backend is running (`uv run python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`).

The `.env` file should point to the backend (already configured):
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Running the App

Start the development server:

```bash
npm run dev
```

The buyer app will run on port **5174** to avoid conflicting with the seller app (which runs on 5173). 

Open your browser to:
[http://localhost:5174](http://localhost:5174)

*Note: If testing on a mobile device, use your computer's local IP address (e.g. `http://192.168.1.100:5174`) printed in the terminal under the "Network" URL.*
