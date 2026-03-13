# Project Blueprint: FastAPI + React Dashboard

## Architecture
- **Backend:** FastAPI (Python) running on http://localhost:8000
- **Frontend:** React + Vite + TypeScript
- **Styling:** Tailwind CSS

## Integration Rules
- All API calls must use an Axios instance with `baseURL: 'http://localhost:8000'`.
- Use the built-in browser to visit `http://localhost:8000/docs` to understand the API schema before writing UI components.
- Frontend components should be modular and stored in `src/components`.

## Behavioral Guidelines
- **Verification:** After building a feature, use the integrated browser to verify the data displays correctly from the real backend.
- do not change anything in backend folder


