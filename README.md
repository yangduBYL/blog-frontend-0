# Blog Frontend

React + Vite frontend for the personal blog platform (public site + admin panel).

## Tech Stack

- React 18 + TypeScript + Vite 5
- React Router v6 (lazy loading)
- Tailwind CSS + shadcn-style UI components
- TanStack Query + Zustand + Axios
- React Hook Form + Zod
- TipTap rich text editor
- Anime.js animations

## Routes

| Path | Description |
|------|-------------|
| `/` | Blog homepage |
| `/article/:slug` | Article detail |
| `/admin/login` | Admin login |
| `/admin` | Admin dashboard |
| `/admin/articles` | Article management |

## Development

```bash
npm install
npm run dev
```

Frontend runs at http://localhost:5173 and proxies API requests to http://localhost:8080.

## Default Admin Login

- Username: `admin`
- Password: `123456`
