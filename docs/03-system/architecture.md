# Architecture

## Layers

1. Frontend (Next.js App Router)
- UI and routing

2. API Layer
- Handles HTTP requests

3. Services Layer
- Business logic
- No UI or DB calls in components

4. Database (Neon + Prisma)
- Stores structured data

## Flow
Client → API → Service → Database → Response