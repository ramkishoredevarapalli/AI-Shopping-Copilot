# AI-Shopping-Copilot

A mobile-first Next.js storefront with an evidence-first recommendation flow. Visitors sign in before viewing the storefront; after signing in, they return to the page they originally requested.

## Backend
- Java 21, Spring Boot 3.4.4, Spring Web, JDBC, Bean Validation, MySQL 8.
- `database/schema.sql` creates `ai_mobile_store` with normalized products and variants.
- The storefront `/login` and `/account` pages use `/api/auth/*`. Local development stores accounts and sessions in `.local-data/mobilemart-auth.sqlite`; Vercel uses the configured `POSTGRES_URL` or `DATABASE_URL` for persistent accounts and sessions. Passwords are protected with scrypt hashes and sessions use HTTP-only cookies. Set `AUTH_API_URL` to use the Spring account API instead; its MySQL tables are in `database/auth_schema.sql` and it hashes passwords with BCrypt.
- The signed-in shopping assistant saves each user's conversations, timestamped messages, and recommendation results in `.local-data/mobilemart-chats.sqlite`. The chat tables are created automatically. Keep this database file (and use persistent storage for `.local-data` when deploying) to retain chat history across restarts; history is not automatically expired.
- Chat history keeps the five most recently active conversations per account. Creating a sixth conversation permanently removes the oldest conversation and its messages.
- `database/sample_products.sql` includes the original 23 sample products. `database/apple_products.sql` adds four Apple models with priced variants. The assistant preview uses the local recommendation catalog and returns eligible phones; prices and availability should be rechecked before purchase.
- The storefront budget comparison uses that same sample catalog and supports maximum budgets from ₹5,000 to ₹1,40,000 in ₹5,000 steps.
- Recommendation flow parses user constraints, filters variants before scoring, then ranks evidence-backed matches. Gemini credentials belong only on the Java server; the deterministic path remains available when Gemini is unavailable.

## Run locally
1. Install Node.js 24 or newer for the built-in SQLite local account store. Install JDK 21, Maven 3.9+, and MySQL 8 only if running the Spring backend.
2. Run `mysql -u root -p < database/schema.sql`, then `mysql -u root -p < database/sample_products.sql`, `mysql -u root -p < database/apple_products.sql`, and `mysql -u root -p < database/auth_schema.sql`.
3. Configure environment variables in your shell or IDE; do not commit files containing local credentials. For local account login, leave `AUTH_API_URL` empty. For the Spring backend, set `DB_PASSWORD` and optionally `GEMINI_API_KEY`, then set `AUTH_API_URL=http://localhost:8080`.
4. From `backend/`, run `mvn spring-boot:run`.
5. Run `pnpm dev` from the project root and open `http://localhost:3000`.
6. Run `mvn test` from `backend/`.

## Notes on accuracy
Prices are only as current as `price_verified_at` and availability is intentionally `unknown` in the starter fixture. The app must not present these values as live. Add a legitimate official retailer feed or scheduled verifier before production use. Gemini is used for intent/explanation only; it never generates SQL, overrides budgets, or supplies product facts.
Vercel account tables are initialized automatically in Postgres. Local SQLite data for orders and assistant chat history uses temporary storage on Vercel and does not persist across function instances. For HTTPS deployments outside Vercel, set `AUTH_COOKIE_SECURE=true`; it must remain false only for local HTTP development. For an existing MySQL database, run `database/migrations/20261027_allow_unknown_ram.sql` before `database/apple_products.sql`. If MySQL was already initialized, run `database/auth_schema.sql` once to add the account tables.
