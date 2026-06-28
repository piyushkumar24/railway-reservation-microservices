<div align="center">

# 🚂 Railway Reservation System

### A Production-Grade, Full-Stack Microservices Application

[![Java](https://img.shields.io/badge/Java-11-orange?style=for-the-badge&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-2.7.14-brightgreen?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-2021.0.8-brightgreen?style=for-the-badge&logo=spring)](https://spring.io/projects/spring-cloud)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.x-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)](https://www.rabbitmq.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

<br/>

> A fully-featured, enterprise-grade railway ticket reservation platform built with a **microservices architecture**. Features real-time service discovery, intelligent load balancing, fault-tolerant circuit breakers, asynchronous messaging via RabbitMQ, secure JWT authentication, and live Stripe payment processing — all orchestrated through an API gateway.

<br/>

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blueviolet?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-success?style=flat-square)

</div>

### 🎥 Demo Video

[![Watch the demo](https://drive.google.com/thumbnail?id=1s8msGJy8AHhQpzyPiuu9M0Gq1nlV7mDM&sz=w1000)](https://drive.google.com/file/d/1s8msGJy8AHhQpzyPiuu9M0Gq1nlV7mDM/view?usp=sharing)

*Click the thumbnail above to watch the full project demo* ▶️

</div>

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🔬 Microservices Overview](#-microservices-overview)
- [⚙️ Tech Stack](#️-tech-stack)
- [🛡️ Resilience Patterns](#️-resilience-patterns)
- [📨 RabbitMQ Messaging](#-rabbitmq-messaging)
- [🔐 Security](#-security)
- [💳 Payments](#-payments)
- [🗄️ Database Setup](#️-database-setup)
- [🚀 Getting Started](#-getting-started)
- [📡 API Endpoints](#-api-endpoints)
- [🖥️ Frontend Pages](#️-frontend-pages)
- [🔍 Monitoring](#-monitoring)
- [📁 Project Structure](#-project-structure)

---

## ✨ Features

### 🎯 Core Functionality
- **Train Search & Discovery** — Search available trains by origin, destination, and date
- **Ticket Booking** — Book tickets with passenger details, class selection, and seat allocation
- **PNR Generation** — Unique 9-digit PNR number per reservation
- **Live Stripe Payments** — Real card payment processing with Stripe Elements
- **Ticket Download** — Generate and download printable ticket PDFs
- **Booking History** — View all past and current reservations per user
- **Cancellation Flow** — Cancel bookings with proper status tracking

### 👑 Admin Dashboard
- **User Management** — View all registered users, promote/demote admin roles
- **System Analytics** — Total users, paid tickets, reservation statistics
- **Train Management** — Add, update, and remove trains from the system
- **Role-Based Access** — Admin-only routes with JWT role enforcement

### 🏗️ Enterprise Architecture
- **Service Discovery** — Automatic service registration with Netflix Eureka
- **Load Balancing** — Client-side load balancing via Spring Cloud LoadBalancer
- **Circuit Breaker** — Resilience4j circuit breakers on all critical paths
- **Retry with Backoff** — Exponential backoff retry for transient failures
- **Async Messaging** — 3-flow RabbitMQ event-driven architecture
- **API Gateway** — Single entry point with routing and resilience filters

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                        React Frontend                          │
│                      (Vite + TypeScript)                       │
│                       localhost:3000                           │
└────────────────────────┬───────────────────────────────────────┘
                         │ HTTP
                         ▼
┌────────────────────────────────────────────────────────────────┐
│                      API Gateway (9001)                        │
│              Spring Cloud Gateway + Circuit Breaker            │
│         Routes: lb://UserService  lb://Train-Details           │
│                 lb://Train-Reservation  lb://Train-Payment      │
└──────┬─────────┬──────────────────┬───────────────────────┬───┘
       │         │                  │                        │
       ▼         ▼                  ▼                        ▼
┌──────────┐ ┌──────────┐  ┌───────────────┐  ┌────────────────────┐
│UserService│ │  Train   │  │     Train     │  │  Payment Gateway   │
│  (8081)  │ │ Details  │  │  Reservation  │  │      (8083)        │
│  JWT Auth │ │  (8090)  │  │    (8091)     │  │  Stripe + RabbitMQ │
│ RabbitMQ │ │ RabbitMQ │  │ CB + Retry +  │  │                    │
│ Consumer  │ │ Producer │  │   RabbitMQ    │  │                    │
└──────────┘ └──────────┘  └───────────────┘  └────────────────────┘
       │         │                  │                        │
       └─────────┴──────────────────┴────────────────────────┘
                                    │
                         ┌──────────▼──────────┐
                         │  Discovery Server   │
                         │  Eureka (8761)      │
                         └─────────────────────┘
                                    │
                         ┌──────────▼──────────┐
                         │     RabbitMQ        │
                         │  localhost:5672     │
                         │  Management: 15672  │
                         └─────────────────────┘
```

---

## 🔬 Microservices Overview

| Service | Port | Role | Database |
|---------|------|------|----------|
| **DiscoveryServer** | 8761 | Eureka Service Registry | — |
| **api-gateway** | 9001 | API Gateway + Routing + Circuit Breaker | — |
| **UserService** | 8081 | Auth, User Management, JWT | `railway_userservice` |
| **TrainDetails** | 8090 | Train CRUD, Seat Availability | `railway_traindetails` |
| **TrainReservation** | 8091 | Booking, PNR, Payment Orchestration | `railway_reservation` |
| **PaymentGateway** | 8083 | Stripe Processing, Payment Records | `payment_gateway` |

---

## ⚙️ Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Java** | 11 | Primary language |
| **Spring Boot** | 2.7.14 | Application framework |
| **Spring Cloud** | 2021.0.8 | Microservices tooling |
| **Spring Security** | 5.7 | Authentication & Authorization |
| **Spring Data JPA** | 2.7 | ORM & Database access |
| **Spring Cloud Gateway** | — | API Gateway & routing |
| **Netflix Eureka** | — | Service discovery & registry |
| **Spring Cloud LoadBalancer** | — | Client-side load balancing |
| **Resilience4j** | — | Circuit breaker & retry |
| **OpenFeign** | — | Declarative REST client |
| **Spring AMQP** | 2.4 | RabbitMQ messaging |
| **Stripe Java SDK** | 20.79 | Payment processing |
| **JWT (jjwt)** | 0.12.3 | Token-based authentication |
| **Hibernate** | 5.6 | JPA implementation |
| **MySQL Connector** | 8.0.33 | Database driver |
| **Lombok** | 1.18.30 | Boilerplate reduction |
| **Spring Boot Actuator** | — | Health & metrics endpoints |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18 | UI framework |
| **TypeScript** | 5 | Type-safe JavaScript |
| **Vite** | 4+ | Build tool & dev server |
| **Tailwind CSS** | 3 | Utility-first styling |
| **Axios** | — | HTTP client |
| **Stripe Elements** | — | Secure card input UI |
| **React Router** | 6 | Client-side routing |
| **Vitest** | — | Unit testing |

### Infrastructure
| Technology | Purpose |
|-----------|---------|
| **RabbitMQ** | Async event-driven messaging |
| **MySQL 8** | Relational database (4 databases) |
| **Maven Wrapper** | Build tool (no Maven install needed) |

---

## 🛡️ Resilience Patterns

### Circuit Breaker (Resilience4j)

The system implements circuit breakers to prevent cascading failures:

```
CLOSED ──(50% failures)──► OPEN ──(10s wait)──► HALF-OPEN ──(success)──► CLOSED
                                                               │
                                                          (failure)
                                                               │
                                                            OPEN
```

**Configured Instances:**

| Circuit Breaker | Protects | Threshold | Wait Duration |
|----------------|----------|-----------|---------------|
| `trainDetailsService` | Feign calls to TrainDetails | 50% failure | 10 seconds |
| `stripeCircuitBreaker` | Stripe payment API calls | 50% failure | 15 seconds |
| `UserService` (Gateway) | UserService routes | 50% failure | 10 seconds |
| `TrainDetails` (Gateway) | TrainDetails routes | 50% failure | 10 seconds |
| `TrainReservation` (Gateway) | Reservation routes | 50% failure | 10 seconds |
| `PaymentGateway` (Gateway) | Payment routes | 50% failure | 10 seconds |

**Fallback Behavior:**
- All Gateway routes return a structured JSON error response from `FallbackController`
- TrainDetails Feign calls fall back to `TrainDetailsClientFallback`
- Stripe API retries 3× with exponential backoff before the circuit opens

### Retry with Exponential Backoff

```
Attempt 1 ──(fail)──► wait 1s ──► Attempt 2 ──(fail)──► wait 2s ──► Attempt 3 ──(fail)──► Circuit Breaker
```

| Retry Instance | Max Attempts | Initial Wait | Multiplier |
|---------------|--------------|-------------|------------|
| `stripeRetry` | 3 | 1000ms | 2× |
| `trainDetailsRetry` | 3 | 500ms | 2× |

### Load Balancing

The API Gateway uses **dynamic `lb://` routing** instead of hardcoded URLs. Spring Cloud LoadBalancer uses round-robin across all registered instances, pulled live from Eureka.

```yaml
# Instead of hardcoded: http://localhost:8081
# Gateway uses service discovery:
uri: lb://UserService
```

---

## 📨 RabbitMQ Messaging

The system uses **Topic Exchanges** for event-driven communication across 3 flows:

### Messaging Architecture

```
TrainReservation (Producer)
    │
    ├──► railway.reservation.exchange
    │       ├── routing: reservation.booked ──► reservation.booked.notification.queue ──► UserService
    │       └── routing: reservation.paid   ──► reservation.paid.notification.queue   ──► UserService
    │
    ├──► reservation.payment.exchange
    │       └── routing: payment.process.request ──► reservation.payment.queue ──► PaymentGateway
    │
    └─── (listens) payment.status.exchange
             └── routing: payment.status.update ──► payment.status.update.queue ◄── PaymentGateway

TrainDetails (Producer)
    └──► seat.availability.exchange
             └── routing: seat.availability.update ──► seat.availability.queue
```

### Message Flows

| Flow | Route | Purpose | Benefit |
|------|-------|---------|---------|
| **A** | TrainReservation → UserService | Booking & payment notifications | Non-blocking async notifications |
| **B** | TrainReservation → PaymentGateway | Payment processing requests | Decouples reservation from payment |
| **C** | PaymentGateway → TrainReservation | Payment status updates | Eventual consistency via async callback |
| **Seat** | TrainDetails → any consumer | Seat availability broadcasts | Real-time seat update propagation |

### RabbitMQ Folder Structure (per service)

```
src/main/java/.../
├── config/
│   └── RabbitMQConfig.java        # Exchange, Queue, Binding declarations
├── messaging/
│   ├── producer/
│   │   └── {Entity}Producer.java  # Sends messages to RabbitMQ
│   └── consumer/
│       └── {Entity}Consumer.java  # Listens and processes messages
└── dto/
    └── {Entity}Message.java       # Serializable message payload DTOs
```

---

## 🔐 Security

- **JWT Bearer Tokens** — Stateless authentication across all services
- **Shared JWT Secret** — Consistent secret across all microservices for cross-service token validation
- **Role-Based Access Control** — `ROLE_USER` and `ROLE_ADMIN` enforced at controller level
- **Spring Security Filter Chain** — JWT filter on every protected endpoint
- **CORS Configuration** — Configured for `localhost:3000` (frontend origin)
- **BCrypt Password Hashing** — All passwords hashed before storage
- **Email Verification** — Token-based email verification on registration

---

## 💳 Payments

- **Stripe Test Mode** — Integration with Stripe test keys
- **Stripe Elements** — Secure, PCI-compliant card input hosted by Stripe

**Payment Flow:**
1. User completes booking → PNR generated → Status: `PENDING`
2. User enters card via Stripe Elements → Token created client-side
3. Token sent to TrainReservation → Stripe charge created server-side
4. On success → Status: `PAID`, Stripe charge ID stored
5. RabbitMQ Flow C → PaymentGateway publishes status → TrainReservation updates asynchronously

- **Payment Records** — Every charge stored in `payment_gateway` database with charge ID, amount, and status
- **Circuit-Protected** — Stripe calls wrapped in Resilience4j `@Retry` + `@CircuitBreaker`

> **Test Card:** `4242 4242 4242 4242` | Any future expiry | Any CVC

---

## 🗄️ Database Setup

The project uses **4 separate MySQL databases** — one per service. Run the setup script to create them all:

```bash
mysql -u root -p < RailwayReservationBackend/sql/setup_databases.sql
```

Or create manually:

```sql
CREATE DATABASE IF NOT EXISTS railway_userservice;
CREATE DATABASE IF NOT EXISTS railway_traindetails;
CREATE DATABASE IF NOT EXISTS railway_reservation;
CREATE DATABASE IF NOT EXISTS payment_gateway;
```

> **Note:** All tables are auto-created by Hibernate (`ddl-auto=update`) on first startup. No manual schema migration is needed.

### Default Database Credentials
Update these in each service's `application.properties` / `application.yml` if different:

```properties
spring.datasource.username=root
spring.datasource.password=root@123
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Java JDK | 11+ |
| MySQL | 8.0+ |
| RabbitMQ | 3.x |
| Node.js | 18+ |
| npm | 9+ |

> **No Maven install needed** — each service includes `mvnw` / `mvnw.cmd` wrapper scripts.

### 1. Start RabbitMQ

Ensure RabbitMQ is running locally:
- AMQP port: `localhost:5672`
- Management UI: [http://localhost:15672](http://localhost:15672) (guest / guest)

### 2. Set Up Databases

```bash
mysql -u root -p < RailwayReservationBackend/sql/setup_databases.sql
```

### 3. Start Backend Services (in order)

```bash
# Terminal 1 — Service Discovery (MUST start first)
cd RailwayReservationBackend/DiscoveryServer
./mvnw.cmd spring-boot:run

# Terminal 2 — UserService
cd RailwayReservationBackend/UserService
./mvnw.cmd spring-boot:run

# Terminal 3 — TrainDetails
cd RailwayReservationBackend/TrainDetails
./mvnw.cmd spring-boot:run

# Terminal 4 — TrainReservation
cd RailwayReservationBackend/TrainReservation
./mvnw.cmd spring-boot:run

# Terminal 5 — PaymentGateway
cd RailwayReservationBackend/PaymentGateway
./mvnw.cmd spring-boot:run

# Terminal 6 — API Gateway (start LAST)
cd RailwayReservationBackend/api-gateway
./mvnw.cmd spring-boot:run
```

### 4. Start Frontend

```bash
cd RailwayReservationFrontend
npm install
npm run dev
```

Frontend: **[http://localhost:3000](http://localhost:3000)**

### 5. Verify All Services Are Up

Eureka Dashboard: **[http://localhost:8761](http://localhost:8761)**

You should see 5 services registered: `USERSERVICE`, `TRAIN-DETAILS`, `TRAIN-RESERVATION`, `TRAIN-PAYMENT-GATEWAY`.

---

## 📡 API Endpoints

All endpoints are proxied through the API Gateway at `http://localhost:9001`.

### Auth — `/api/v1/auth`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/signup` | ❌ | Register new user |
| `POST` | `/auth/login` | ❌ | Login, returns JWT |
| `GET` | `/auth/verify-email?token=` | ❌ | Verify email address |
| `POST` | `/auth/forgot-password` | ❌ | Request password reset |
| `POST` | `/auth/reset-password` | ❌ | Reset with token |

### Users — `/api/v1/users`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/users/me` | 🔑 JWT | Get current user profile |
| `PUT` | `/users/me` | 🔑 JWT | Update profile |
| `GET` | `/users/all` | 👑 Admin | Get all users |
| `PUT` | `/users/{id}/role` | 👑 Admin | Update user role |
| `DELETE` | `/users/{id}` | 👑 Admin | Delete user |

### Trains — `/api/v1`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/trains` | ❌ | Get all trains |
| `GET` | `/trains/{id}` | ❌ | Get train by ID |
| `POST` | `/trains` | 👑 Admin | Add new train |
| `PUT` | `/trains/{id}` | 👑 Admin | Update train |
| `DELETE` | `/trains/{id}` | 👑 Admin | Delete train |

### Reservations — `/api/v1`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/reservations` | 🔑 JWT | Book a ticket |
| `GET` | `/reservations/my` | 🔑 JWT | Get my reservations |
| `GET` | `/reservations/pnr/{pnr}` | 🔑 JWT | Lookup by PNR |
| `POST` | `/reservations/payment/{pnr}` | 🔑 JWT | Process Stripe payment |
| `DELETE` | `/reservations/{id}` | 🔑 JWT | Cancel reservation |
| `GET` | `/stripe-key` | 🔑 JWT | Get Stripe publishable key |

### Payments — `/api/v1`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/payments/{id}` | 🔑 JWT | Get payment by ID |
| `GET` | `/payments/pnr/{pnr}` | 🔑 JWT | Get payment by PNR |
| `GET` | `/payments/charge/{chargeId}` | 🔑 JWT | Get by Stripe charge ID |

---

## 🖥️ Frontend Pages

| Page | Route | Access | Description |
|------|-------|--------|-------------|
| **Home** | `/` | Public | Landing page |
| **Login** | `/login` | Public | JWT login |
| **Sign Up** | `/signup` | Public | Registration |
| **Trains** | `/trains` | 🔑 Auth | Browse & search trains |
| **Reservations** | `/reservations` | 🔑 Auth | Book tickets, view PNR |
| **Payment** | `/payment` | 🔑 Auth | Stripe card payment |
| **Profile** | `/profile` | 🔑 Auth | User profile management |
| **Admin Dashboard** | `/admin` | 👑 Admin | User & system management |

---

## 🔍 Monitoring

### Eureka Registry
```
http://localhost:8761
```

### RabbitMQ Management UI
```
http://localhost:15672
Username: guest | Password: guest
```

### Spring Boot Actuator (per service)
```bash
# Health
GET http://localhost:{port}/api/v1/actuator/health

# Circuit breaker states (CLOSED / OPEN / HALF_OPEN)
GET http://localhost:8091/api/v1/actuator/circuitbreakers

# Retry metrics
GET http://localhost:8091/api/v1/actuator/retries

# All metrics
GET http://localhost:{port}/api/v1/actuator/metrics
```

---

## 📁 Project Structure

```
Railway Reservation/
├── .gitignore
├── README.md
│
├── RailwayReservationBackend/
│   ├── DiscoveryServer/              # Eureka Service Registry (8761)
│   ├── api-gateway/                  # API Gateway + Circuit Breaker (9001)
│   ├── UserService/                  # Auth + User Management (8081)
│   │   └── src/main/java/.../
│   │       ├── config/               # Security + RabbitMQ config
│   │       ├── controller/           # Auth + User REST controllers
│   │       ├── messaging/consumer/   # RabbitMQ event consumers
│   │       ├── security/             # JWT filter + provider
│   │       └── service/              # Business logic + Email
│   ├── TrainDetails/                 # Train CRUD + Seat Broadcasts (8090)
│   │   └── src/main/java/.../
│   │       ├── config/               # RabbitMQ config
│   │       ├── messaging/producer/   # Seat availability producer
│   │       └── service/              # Train service
│   ├── TrainReservation/             # Core booking engine (8091)
│   │   └── src/main/java/.../
│   │       ├── client/               # Feign client for TrainDetails
│   │       ├── config/               # Stripe + RabbitMQ config
│   │       ├── messaging/
│   │       │   ├── producer/         # Booking/payment event publisher
│   │       │   └── consumer/         # Payment status consumer
│   │       └── service/              # Resilience4j + business logic
│   ├── PaymentGateway/               # Stripe payment processing (8083)
│   │   └── src/main/java/.../
│   │       ├── config/               # RabbitMQ config
│   │       ├── messaging/
│   │       │   ├── producer/         # Payment status publisher
│   │       │   └── consumer/         # Payment request consumer
│   │       └── service/              # Stripe + RabbitMQ integration
│   └── sql/
│       └── setup_databases.sql       # Database creation script
│
└── RailwayReservationFrontend/       # React + Vite frontend (3000)
    └── src/
        ├── pages/                    # Route-level page components
        ├── components/               # Reusable UI components
        ├── services/                 # Axios API service layer
        ├── context/                  # Auth React Context
        └── types/                    # TypeScript type definitions
```

---

## ⚠️ Configuration Notes

| Config | Location | Note |
|--------|----------|------|
| **Stripe Keys** | `TrainReservation/application.properties` & `PaymentGateway/application.properties` | Replace with your own keys from [stripe.com/dashboard](https://dashboard.stripe.com) |
| **JWT Secret** | All `application.properties` / `application.yml` | Must be identical across all services |
| **DB Credentials** | Each service's `application.properties` | Default: `root` / `root@123` |
| **Email SMTP** | `UserService/application.yml` | Optional — tokens logged to console if not configured |

---


<div align="center">

Built with ❤️ using **Spring Boot** · **Spring Cloud** · **React** · **RabbitMQ** · **Stripe**

⭐ **Star this repo if you found it helpful!**

</div>
