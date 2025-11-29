// Package config provides configuration management for the SMS Backend API.
// It loads configuration from environment variables with sensible defaults,
// supporting database, server, and JWT authentication settings.
package config

import (
	"os"
	"github.com/joho/godotenv"
)

// Config holds all configuration settings for the application.
// It's structured into logical groups for better organization and maintainability.
type Config struct {
	Database DatabaseConfig
	Server   ServerConfig
	JWT      JWTConfig
}

// DatabaseConfig contains PostgreSQL database connection settings.
type DatabaseConfig struct {
	Host     string // Database host (default: localhost)
	Port     string // Database port (default: 5432)
	User     string // Database username (default: postgres)
	Password string // Database password
	Name     string // Database name (default: sms_database)
	SSLMode  string // SSL mode for connection (default: disable)
}

// ServerConfig contains HTTP server settings.
type ServerConfig struct {
	Host string // Server host (default: localhost)
	Port string // Server port (default: 8080)
}

// JWTConfig contains JWT authentication settings.
type JWTConfig struct {
	Secret    string // JWT signing secret (default: your-secret-key)
	ExpiresIn string // JWT expiration time (default: 24h)
}

// Load initializes and returns application configuration.
// It loads from .env file if present, then applies environment variables.
// If environment variables are not set, sensible defaults are used.
func Load() *Config {
	godotenv.Load()

	return &Config{
		Database: DatabaseConfig{
			Host:     getEnv("DB_HOST", "localhost"),
			Port:     getEnv("DB_PORT", "5432"),
			User:     getEnv("DB_USER", "postgres"),
			Password: getEnv("DB_PASSWORD", ""),
			Name:     getEnv("DB_NAME", "sms_database"),
			SSLMode:  getEnv("DB_SSLMODE", "disable"),
		},
		Server: ServerConfig{
			Host: getEnv("SERVER_HOST", "localhost"),
			Port: getEnv("SERVER_PORT", "8080"),
		},
		JWT: JWTConfig{
			Secret:    getEnv("JWT_SECRET", "your-secret-key"),
			ExpiresIn: getEnv("JWT_EXPIRES_IN", "24h"),
		},
	}
}

// getEnv retrieves an environment variable value or returns a default value if not set.
// This helper function provides a clean way to handle optional environment variables.
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}