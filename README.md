# Network Scanner

A monorepo containing a Network Scanner mobile app and API server.

## Overview

This is a **pnpm workspace monorepo** with two main applications:

- **network-scanner**: Expo/React Native mobile app for scanning network devices
- **api-server**: Express.js API server for backend services

## Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL database (for api-server)

## Installation

```bash
# Install dependencies
pnpm install
```

## Running the API Server

```bash
# Start the API server in development mode (runs on port 5000)
pnpm --filter @workspace/api-server run dev

# Or build and start
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/api-server run start
```

## Running the Network Scanner App

```bash
# Start Expo dev server
pnpm --filter @workspace/network-scanner run dev

# Build for Android
pnpm --filter @workspace/network-scanner run build

# Serve the web build
pnpm --filter @workspace/network-scanner run serve
```

## Database

```bash
# Push schema to database (requires DATABASE_URL env var)
pnpm --filter @workspace/db run push
```

## Project Structure

```
├── artifacts/
│   ├── api-server/       # Express API server
│   └── network-scanner/  # Expo mobile app
├── lib/
│   ├── api-client-react/  # Generated React API client
│   ├── api-spec/        # OpenAPI spec & codegen
│   ├── api-zod/        # Zod schemas from OpenAPI
│   └── db/             # Database schema & Drizzle ORM
├── scripts/            # Build/run scripts
└── pnpm-workspace.yaml # Workspace config
```

## Tech Stack

- **Mobile App**: Expo, React Native, Expo Router
- **API Server**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **API Validation**: Zod
- **Package Manager**: pnpm workspaces

## Environment Variables

For the API server, set:

- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: development or production
