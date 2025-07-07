# Suiverse

This is a Next.js application. The project can be built and run using Docker.

## Local Development

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

## Docker

To build and run the application using Docker:

```bash
# Build the image
docker build -t suiverse .

# Run with environment variables
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_BACKEND_URL=http://backend:8080 \
  -e NEXTAUTH_URL=http://localhost:3000 \
  suiverse
```

Environment variables are defined in `.env.example` for reference.
