# Social Post AI

AI-assisted social media content app: draft a topic once, get platform-tailored
copy from Claude, and distribute it to your social accounts via Make.com —
from a Flutter mobile app backed by an Express + Firebase API.

## Structure

```
app-/
├── backend/                 Express API + Firebase Cloud Functions
│   ├── src/
│   │   ├── server.js        Local/Docker entrypoint (app.listen)
│   │   ├── app.js            Express app factory (middleware + routes)
│   │   ├── routes/           posts.js, analytics.js
│   │   ├── services/         claudeService.js, makeWebhookService.js
│   │   ├── middleware/       auth.js (Firebase ID token check), errorHandler.js
│   │   └── config/           firebase.js (Admin SDK init)
│   ├── api/index.js          Vercel serverless entrypoint
│   ├── functions/index.js    Firebase Cloud Functions (sync, analytics, webhook callback)
│   ├── tests/                Jest + Supertest + nock integration tests
│   ├── firebase.json, firestore.rules
│   ├── Dockerfile, docker-compose.yml, vercel.json
│   └── .env.example
└── mobile/                   Flutter app
    ├── lib/
    │   ├── main.dart          App entrypoint, Provider wiring, auth gate
    │   ├── screens/           login, dashboard, post_creator, results, analytics
    │   ├── controllers/       AuthController, PostController, AnalyticsController
    │   ├── services/          ApiService (backend calls), AuthService (Firebase Auth)
    │   └── models/            Post, AnalyticsSummary
    ├── test/controllers/      Controller unit tests (hand-rolled fakes, no codegen needed)
    └── pubspec.yaml
```

## Backend

```bash
cd backend
cp .env.example .env   # fill in ANTHROPIC_API_KEY, MAKE_WEBHOOK_URL, FIREBASE_*
npm install
npm run dev             # local dev, http://localhost:3000
npm test                 # Jest suite (mocks Anthropic + Make.com, no live keys needed)
```

Endpoints (all except `/health` require `Authorization: Bearer <Firebase ID token>`):

- `POST /api/posts/create` — save a draft `{ topic, tone, platforms[] }`
- `POST /api/posts/optimize` — call Claude for per-platform copy
- `POST /api/posts/distribute` — push optimized copy through the Make.com webhook
- `GET /api/posts/:id`
- `GET /api/analytics?from=&to=&platform=` — distribution summary

Note: if `FIREBASE_*` env vars are unset, the API still runs (useful for local
dev / running the test suite) but skips Firestore persistence and auth
verification, treating every request as `local-dev-user`.

### Deployment

- **Docker**: `docker-compose up` (API on `:3000`, Firestore/Functions emulator on `:8080`/`:5001`/`:4000`)
- **Vercel**: `vercel deploy` from `backend/` (serverless entrypoint at `api/index.js`)
- **Firebase Functions**: `cd backend/functions && npm install && firebase deploy --only functions,firestore:rules`

## Mobile (Flutter)

This environment has no Flutter/Dart SDK, so `lib/` and `test/` were written
by hand and have **not** been run through `flutter analyze` / `flutter test` —
verify locally before shipping. Platform folders (`android/`, `ios/`, etc.)
aren't generated yet either.

```bash
cd mobile
flutter create .          # generates android/, ios/, web/ scaffolding
flutterfire configure      # wires firebase_options.dart for your Firebase project
flutter pub get
flutter test                # controller tests (login validation, post creation/distribution, analytics)
flutter run --dart-define=API_BASE_URL=http://localhost:3000
```

Screens: **Login** (email/password + validation) → **Dashboard** (stat cards,
recent posts, FAB) → **Post Creator** (topic, tone chips, platform checkboxes)
→ **Results** (per-platform tabs, copy-to-clipboard, post-to-platforms) →
**Analytics** (pie chart, success rate, date range filter).

## Environment variables (backend/.env)

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API key for post generation |
| `CLAUDE_MODEL` | Defaults to `claude-sonnet-5` |
| `MAKE_WEBHOOK_URL` | Make.com scenario webhook that fans out to social platforms |
| `MAKE_WEBHOOK_SECRET` | Optional HMAC secret Make.com signs its callback with |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase Admin SDK service account |
