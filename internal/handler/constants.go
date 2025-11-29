package handler

// Common error messages used across all handlers
const (
	ErrInvalidRequestBody = "Invalid request body"
	ErrInvalidID          = "Invalid ID"
	ErrInvalidUserID      = "Invalid user ID"
	ErrInvalidCustomerID  = "Invalid customer ID"
	ErrInvalidDriverID    = "Invalid driver ID"
	ErrInvalidOrderID     = "Invalid order ID"
	ErrInvalidCarID       = "Invalid Car ID"
	ErrInvalidShippingID  = "Invalid shipping ID"
)

// API endpoints (for frontend if needed)
const (
	APICarsPath    = "/api/v1/cars/"
	APIDriversPath = "/api/v1/drivers/"
)

// HTTP headers
const (
	HeaderContentType = "Content-Type"
)
