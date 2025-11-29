package domain

type UserRole string

const (
	RoleAdmin  UserRole = "admin"
	RoleStaff  UserRole = "staff"
	RoleDriver UserRole = "driver"
)

type User struct {
	BaseModel
	Username string   `gorm:"uniqueIndex;not null" json:"username"`
	Password string   `gorm:"not null" json:"-"` // Password is not included in JSON responses
	Role     UserRole `gorm:"type:varchar(20);not null" json:"role"`
	DriverID *uint    `gorm:"index" json:"driver_id,omitempty"` // Optional: Link to Driver for driver role
	Driver   *Driver  `gorm:"foreignKey:DriverID" json:"driver,omitempty"`
}

type LoginRequest struct {
	Username string `json:"username" validate:"required"`
	Password string `json:"password" validate:"required"`
}

type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

type CreateUserRequest struct {
	Username string   `json:"username" validate:"required"`
	Password string   `json:"password" validate:"required,min=6"`
	Role     UserRole `json:"role" validate:"required,oneof=admin staff driver"`
	DriverID *uint    `json:"driver_id,omitempty"`
}

type UpdateUserRequest struct {
	Username string   `json:"username,omitempty"`
	Password string   `json:"password,omitempty"`
	Role     UserRole `json:"role,omitempty"`
	DriverID *uint    `json:"driver_id,omitempty"`
}
