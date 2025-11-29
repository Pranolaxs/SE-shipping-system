# SMS Backend - Shipping Management System

A Go backend API built with clean architecture using Fiber and GORM for a shipping management system.

## Architecture

```
SMS-Backend/
├── internal/
│   ├── config/          # Configuration management
│   ├── database/        # Database connection and migration
│   ├── domain/          # Domain entities (Customer, Order, Shipment, Vehicle)
│   ├── handler/         # HTTP handlers (controllers)
│   ├── repository/      # Data access layer
│   │   └── postgres/    # PostgreSQL implementations
│   ├── routes/          # Route definitions
│   └── service/         # Business logic layer
├── main.go             # Application entry point
├── go.mod              # Go modules
└── .env.example        # Environment variables template
```

## Features

- Clean Architecture implementation
- RESTful API with Fiber framework
- PostgreSQL database with GORM ORM
- UUID-based entity identification
- CORS enabled
- Health check endpoint
- Environment-based configuration

## Domain Models

### Customer
- ID, Name, Contact Person, Email, Phone, Address
- Status: active, premium, new, inactive
- Shipment history tracking

### Order
- Customer association, Items, Quantity, Origin/Destination
- Status: ready-to-ship, processing, assigned, urgent
- Priority: high, normal, low

### Shipment
- Customer/Order/Vehicle associations
- Status: pending, in-transit, delivered, exception
- Delivery tracking and estimation

### Vehicle
- Driver assignment, Capacity, Location
- Status: available, in-transit, loading, maintenance
- Maintenance scheduling

## Quick Start

1. Copy environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

2. Install dependencies:
```bash
go mod tidy
```

3. Run the application:
```bash
go run main.go
```

## API Endpoints

- `GET /health` - Health check
- `POST /api/v1/customers` - Create customer
- `GET /api/v1/customers` - List customers
- `GET /api/v1/customers/:id` - Get customer by ID
- `PUT /api/v1/customers/:id` - Update customer
- `DELETE /api/v1/customers/:id` - Delete customer

Additional endpoints for orders, shipments, and vehicles are ready for implementation.

## Development

This is a foundational structure. Implement additional handlers, services, and repositories as needed for your specific requirements.