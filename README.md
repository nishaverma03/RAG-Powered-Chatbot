# API Server (api-server)
Express server that orchestrates the RAG flow:
- Calls embedding-service to retrieve top-k passages
- Builds a prompt and forwards to Google Gemini (configure GEMINI_API_KEY & GEMINI_API_URL)
- Stores session history in Redis
- Exposes endpoints for session management and message handling
