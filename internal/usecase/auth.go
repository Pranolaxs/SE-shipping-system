package usecase

import (
	"errors"
	"sms-backend/internal/domain"
	"sms-backend/internal/repository/postgres"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// AuthUsecase handles authentication business logic
type AuthUsecase struct {
	userRepo  *postgres.UserRepository
	jwtSecret string
}

// NewAuthUsecase creates a new authentication use case
func NewAuthUsecase(userRepo *postgres.UserRepository, jwtSecret string) *AuthUsecase {
	return &AuthUsecase{
		userRepo:  userRepo,
		jwtSecret: jwtSecret,
	}
}

// JWTClaims represents the JWT token claims
type JWTClaims struct {
	UserID   uint             `json:"user_id"`
	Username string           `json:"username"`
	Role     domain.UserRole  `json:"role"`
	jwt.RegisteredClaims
}

// Login authenticates a user and returns a JWT token
func (uc *AuthUsecase) Login(req domain.LoginRequest) (*domain.LoginResponse, error) {
	// Find user by username
	user, err := uc.userRepo.GetByUsername(req.Username)
	if err != nil {
		return nil, errors.New("invalid username or password")
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		return nil, errors.New("invalid username or password")
	}

	// Generate JWT token
	token, err := uc.generateToken(user)
	if err != nil {
		return nil, errors.New("failed to generate token")
	}

	return &domain.LoginResponse{
		Token: token,
		User:  *user,
	}, nil
}

// Register creates a new user with encrypted password
func (uc *AuthUsecase) Register(req domain.CreateUserRequest) (*domain.User, error) {
	// Check if username already exists
	if _, err := uc.userRepo.GetByUsername(req.Username); err == nil {
		return nil, errors.New("username already exists")
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, errors.New("failed to hash password")
	}

	// Create user
	user := &domain.User{
		Username: req.Username,
		Password: string(hashedPassword),
		Role:     req.Role,
		DriverID: req.DriverID,
	}

	if err := uc.userRepo.Create(user); err != nil {
		return nil, err
	}

	return user, nil
}

// GetAllUsers retrieves all users
func (uc *AuthUsecase) GetAllUsers() ([]domain.User, error) {
	return uc.userRepo.GetAll()
}

// GetUserByID retrieves a user by ID
func (uc *AuthUsecase) GetUserByID(id uint) (*domain.User, error) {
	return uc.userRepo.GetByID(id)
}

// UpdateUser updates a user
func (uc *AuthUsecase) UpdateUser(id uint, req domain.UpdateUserRequest) error {
	user := &domain.User{
		Username: req.Username,
		Role:     req.Role,
		DriverID: req.DriverID,
	}

	// Hash new password if provided
	if req.Password != "" {
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		if err != nil {
			return errors.New("failed to hash password")
		}
		user.Password = string(hashedPassword)
	}

	return uc.userRepo.Update(id, user)
}

// DeleteUser deletes a user
func (uc *AuthUsecase) DeleteUser(id uint) error {
	return uc.userRepo.Delete(id)
}

// ValidateToken validates a JWT token and returns the claims
func (uc *AuthUsecase) ValidateToken(tokenString string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(uc.jwtSecret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("invalid token")
}

// generateToken creates a JWT token for the user
func (uc *AuthUsecase) generateToken(user *domain.User) (string, error) {
	claims := JWTClaims{
		UserID:   user.ID,
		Username: user.Username,
		Role:     user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(uc.jwtSecret))
}
