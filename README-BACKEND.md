# Boundless Explorer Monitor - Backend API Specification

This document outlines the expected API endpoints that the Go backend should implement for the Boundless Explorer monitoring application.

## API Base URL

The frontend expects the backend at: `http://localhost:8080/api` (configurable via `REACT_APP_API_URL` environment variable)

## Required Endpoints

### 1. Get Orders and Cycles Data

**Endpoint:** `GET /api/orders-cycles`

**Description:** Returns historical data for orders taken and cycles proven, scraped from the Boundless explorer every 2 hours at UTC intervals (6:00, 8:00, 10:00, etc.)

**Response:**
```json
{
  "data": [
    {
      "timestamp": "2025-10-30 06:00:00 UTC",
      "ordersTaken": 125,
      "cyclesProven": 456
    },
    {
      "timestamp": "2025-10-30 08:00:00 UTC",
      "ordersTaken": 132,
      "cyclesProven": 489
    }
  ],
  "lastUpdated": "2025-10-30T10:15:00Z"
}
```

**Fields:**
- `timestamp` (string): UTC timestamp in format "YYYY-MM-DD HH:MM:SS UTC"
- `ordersTaken` (number): Number of orders taken from Boundless explorer
- `cyclesProven` (number): Number of cycles proven from Boundless explorer
- `lastUpdated` (string): ISO 8601 timestamp of when the data was last updated

### 2. Get Collateral Balance Data

**Endpoint:** `GET /api/collateral`

**Description:** Returns historical collateral balance data for three provers, scraped from the ETH contract every 15 minutes

**Response:**
```json
{
  "data": [
    {
      "timestamp": "2025-10-30 10:00:00 UTC",
      "prover1": 1500000.00,
      "prover2": 1250000.00,
      "prover3": 1800000.00
    },
    {
      "timestamp": "2025-10-30 10:15:00 UTC",
      "prover1": 1501250.50,
      "prover2": 1248900.25,
      "prover3": 1802100.75
    }
  ],
  "lastUpdated": "2025-10-30T10:15:00Z"
}
```

**Fields:**
- `timestamp` (string): UTC timestamp in format "YYYY-MM-DD HH:MM:SS UTC"
- `prover1` (number): Collateral balance for Prover 1 from ETH contract
- `prover2` (number): Collateral balance for Prover 2 from ETH contract
- `prover3` (number): Collateral balance for Prover 3 from ETH contract
- `lastUpdated` (string): ISO 8601 timestamp of when the data was last updated

### 3. Get All Monitoring Data (Optional Combined Endpoint)

**Endpoint:** `GET /api/monitoring`

**Description:** Returns both orders/cycles and collateral data in a single request

**Response:**
```json
{
  "ordersAndCycles": {
    "data": [...],
    "lastUpdated": "2025-10-30T10:15:00Z"
  },
  "collateral": {
    "data": [...],
    "lastUpdated": "2025-10-30T10:15:00Z"
  }
}
```

## Database Schema

### Table: orders_cycles

```sql
CREATE TABLE orders_cycles (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    orders_taken INTEGER NOT NULL,
    cycles_proven INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_orders_cycles_timestamp ON orders_cycles(timestamp DESC);
```

### Table: collateral_balance

```sql
CREATE TABLE collateral_balance (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    prover1 DECIMAL(20, 2) NOT NULL,
    prover2 DECIMAL(20, 2) NOT NULL,
    prover3 DECIMAL(20, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_collateral_timestamp ON collateral_balance(timestamp DESC);
```

## Scraping Requirements

### Orders and Cycles Scraper

- **Frequency:** Every 2 hours
- **Schedule:** Run at UTC times: 00:00, 02:00, 04:00, 06:00, 08:00, 10:00, 12:00, 14:00, 16:00, 18:00, 20:00, 22:00
- **Source:** Boundless Explorer API/Website
- **Data to scrape:**
  - Total orders taken
  - Total cycles proven
- **Storage:** Save to PostgreSQL `orders_cycles` table

### Collateral Balance Scraper

- **Frequency:** Every 15 minutes
- **Schedule:** Run at :00, :15, :30, :45 of every hour
- **Source:** Ethereum smart contract
- **Data to scrape:**
  - Collateral balance for Prover 1
  - Collateral balance for Prover 2
  - Collateral balance for Prover 3
- **Storage:** Save to PostgreSQL `collateral_balance` table

## Docker Compose Configuration

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: boundless_monitor
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: postgres://postgres:postgres@postgres:5432/boundless_monitor?sslmode=disable
      EXPLORER_URL: https://boundless-explorer-url.com
      ETH_RPC_URL: https://eth-rpc-url.com
      CONTRACT_ADDRESS: 0x...
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      VITE_API_URL: http://backend:8080/api
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

## CORS Configuration

The backend should enable CORS to allow the frontend to make requests:

```go
// Example CORS middleware for Go
func corsMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
        
        if r.Method == "OPTIONS" {
            w.WriteHeader(http.StatusOK)
            return
        }
        
        next.ServeHTTP(w, r)
    })
}
```

## Environment Variables

### Backend

- `DATABASE_URL`: PostgreSQL connection string
- `EXPLORER_URL`: Boundless explorer base URL
- `ETH_RPC_URL`: Ethereum RPC endpoint
- `CONTRACT_ADDRESS`: Smart contract address for collateral data
- `PORT`: Server port (default: 8080)

### Frontend

- `VITE_API_URL`: Backend API base URL (default: http://localhost:8080/api)
  - For development: Create a `.env` file with `VITE_API_URL=http://localhost:8080/api`
  - For production: Set the environment variable in your deployment configuration

## Error Handling

All endpoints should return appropriate HTTP status codes:

- `200 OK`: Successful request
- `500 Internal Server Error`: Server-side error
- `503 Service Unavailable`: External service (explorer/blockchain) unavailable

Error response format:
```json
{
  "error": "Error message description"
}
```