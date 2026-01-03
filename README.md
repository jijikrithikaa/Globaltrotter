# Global Trotter - Travel Planning Application

This is a [Next.js](https://nextjs.org) project.

## ❓ Where is `index.html`?

In Next.js (App Router), there is no static `index.html` file in the source code. Instead, the HTML structure is generated dynamically:

-   **`app/layout.tsx`**: This file contains the `<html>` and `<body>` tags. It acts as the "shell" for your application.
-   **`app/page.tsx`**: This is the "Home" page that renders at `/` (the root URL).

To edit the content of your homepage, modify **`app/page.tsx`**.
To edit the global font or HTML structure, modify **`app/layout.tsx`**.

## Getting Started

1.  Run the development server:

```bash
npm run dev
```

2.  Open [http://localhost:3000](http://localhost:3000) with your browser.

## Features

-   **Authentication**: Login/Signup with secure password hashing.
-   **Dashboard**: Dynamic travel planning interface.
-   **Database**: SQLite (via Prisma).
-   **Theme**: Ocean Blue & Green with Poppins font.

## Database Setup

If you see database errors, run:

```bash
npx prisma generate
npx prisma db push
```
