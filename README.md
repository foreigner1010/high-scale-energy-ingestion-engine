# High-Scale Energy Ingestion Engine

A scalable backend system built using **NestJS + PostgreSQL** designed to ingest and analyze high-frequency telemetry data from:

- Smart Meters (AC Grid Side)
- Electric Vehicles (DC Battery Side)

The system is engineered to handle **14.4 million records per day** while ensuring:

- Fast real-time dashboard access
- Optimized analytical queries
- No full table scans
- Clear separation of operational and historical data

---

# Architecture Overview

## Data Flow

Devices (10,000+ EVs & Smart Meters)  
⬇  
POST /v1/ingest/\*  
⬇  
Hot Path (Live Tables - UPSERT)  
Cold Path (History Tables - INSERT)  
⬇  
GET /v1/analytics/performance/:vehicleId

---

# Tech Stack

- Framework: NestJS (TypeScript)
- Database: PostgreSQL
- ORM: TypeORM (Raw SQL used for analytics optimization)
- Containerization: Docker + Docker Compose
- Validation: class-validator
- Indexing Strategy: Composite B-Tree Index

---

# Scale Calculation

Each device sends data every 60 seconds.

10,000 devices × 1,440 minutes/day = 14,400,000 records/day

The system is designed to sustain this load via:

- Append-only history tables
- Composite indexing
- Hot/Cold data separation
- Stateless service design

---

# Data Strategy (Hot vs Cold Separation)

## Operational Store (Hot)

Used for real-time dashboard queries.

Tables:

- vehicle_live_status
- meter_live_status

Characteristics:

- Updated using UPSERT
- Always contains latest state
- Small dataset (max ~10,000 rows)
- O(1) lookup performance

---

## Historical Store (Cold)

Used for analytics and reporting.

Tables:

- vehicle_telemetry_history
- meter_telemetry_history

Characteristics:

- Append-only INSERT strategy
- Designed for billions of rows
- Indexed for analytical queries
- Immutable audit trail

---

# Insert vs Upsert Strategy

## History Path (INSERT Only)

Every telemetry event is appended:

INSERT INTO vehicle_telemetry_history (...)

Benefits:

- No row locking contention
- Time-series optimized
- Full audit trail

---

## Live Path (UPSERT / Atomic Update)

INSERT ...  
ON CONFLICT(vehicleId)  
DO UPDATE SET ...

Benefits:

- Keeps only latest state
- Prevents duplicate entries
- Avoids scanning history for current status

---

# Polymorphic Ingestion

## Vehicle Telemetry

POST /v1/ingest/vehicle

Example request:

{
"vehicleId": "V1",
"soc": 80,
"kwhDeliveredDc": 12.5,
"batteryTemp": 35,
"timestamp": "2026-02-12T10:00:00Z"
}

---

## Meter Telemetry

POST /v1/ingest/meter

Example request:

{
"meterId": "V1",
"kwhConsumedAc": 15.2,
"voltage": 230,
"timestamp": "2026-02-12T10:00:00Z"
}

---

# Analytical Endpoint

GET /v1/analytics/performance/:vehicleId

Returns:

- Total AC consumed (24h)
- Total DC delivered (24h)
- Efficiency ratio (DC/AC)
- Average battery temperature
- Health status indicator

Example response:

{
"vehicleId": "V1",
"totalAc": 15.2,
"totalDc": 12.5,
"efficiency": 0.82,
"avgBatteryTemp": 35,
"healthStatus": "POTENTIAL_FAULT"
}

---

# Performance Optimization (No Full Table Scan)

Composite index applied in entity:

@Index(['vehicleId', 'timestamp'])

Generated in PostgreSQL as:

CREATE INDEX ...  
ON vehicle_telemetry_history (vehicleId, timestamp);

---

## Query Plan Verification

Using:

EXPLAIN ANALYZE SELECT ...

Confirmed:

Index Scan using IDX\_...

✔ No sequential scan  
✔ No full table scan  
✔ Optimized range filtering

---

# Energy Correlation Logic

Efficiency calculation:

Efficiency = DC Delivered / AC Consumed

AC comes from meter stream.  
DC comes from vehicle stream.

Correlation strategy:

- Matched by device identifier
- Filtered within a 24-hour time window

In production, correlation could use:

- Charging session IDs
- Event stream joins
- Transaction identifiers

---

# Running the Project

Start services:

docker compose up --build

---

## Endpoints

Ingest Vehicle  
POST http://localhost:3000/v1/ingest/vehicle

Ingest Meter  
POST http://localhost:3000/v1/ingest/meter

Analytics  
GET http://localhost:3000/v1/analytics/performance/:vehicleId

---

# Project Structure

src/
├── ingestion/
├── analytics/
├── entities/
├── dto/
└── app.module.ts

---

# Scalability Strategy

To handle 14.4M+ records per day:

- Append-only writes
- Composite B-tree indexing
- Hot/Cold data separation
- Stateless NestJS service (horizontally scalable)
- Dockerized deployment

---

# Future Enhancements

- Time-based table partitioning
- Read replicas for analytics
- Batch ingestion
- Connection pool tuning
- Redis caching layer

---

# Summary

This system delivers:

✔ Polymorphic ingestion  
✔ Insert vs Upsert persistence logic  
✔ Hot/Cold data modeling  
✔ Indexed analytical queries  
✔ No full table scans  
✔ Dockerized deployment  
✔ Designed for 14.4M records/day

Built as part of a high-scale backend engineering assignment.
