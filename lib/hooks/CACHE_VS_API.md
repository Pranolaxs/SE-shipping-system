# Cache Keys vs API Endpoints

## 🎯 Important: They Are Different!

### Query Cache Keys (React Query - In Memory)
```typescript
['cache', 'orders']                    // All orders cache root
['cache', 'orders', 'list']            // Orders list in cache
['cache', 'orders', 'detail', 123]     // Order 123 in cache
['cache', 'customers', 'list']         // Customers list in cache
```

**Purpose:** Identify cached data in browser memory
**Used by:** React Query for caching/refetching
**Location:** Browser RAM
**Defined in:** `lib/hooks/useOrders.ts`, `lib/hooks/useCustomers.ts`

---

### Backend API Endpoints (HTTP Requests)
```typescript
/api/v1/orders                         // GET all orders from server
/api/v1/orders/123                     // GET order 123 from server
/api/v1/customers                      // GET all customers from server
/health                                // Health check endpoint
```

**Purpose:** Fetch/update data from backend server
**Used by:** apiClient for HTTP requests
**Location:** Backend server (Go)
**Defined in:** `lib/api.ts`, `SMS-Backend/internal/routes/routes.go`

---

## 📊 How They Work Together

```typescript
// 1. Component requests data
const { data: orders } = useOrders()

// 2. React Query checks cache with key: ['cache', 'orders', 'list']
//    Cache HIT? → Return cached data ✅
//    Cache MISS? → Continue to step 3...

// 3. apiClient makes HTTP request to: /api/v1/orders
const response = await fetch('http://localhost:3001/api/v1/orders')

// 4. Response stored in cache with key: ['cache', 'orders', 'list']
queryClient.setQueryData(['cache', 'orders', 'list'], response)

// 5. Component receives data
```

---

## 🔍 Visual Example

### User visits Orders page:

```
Component:
  useOrders()
       ↓
React Query:
  Check cache: ['cache', 'orders', 'list']
       ↓ (not found)
apiClient:
  fetch('/api/v1/orders')
       ↓
Backend Server:
  GET /api/v1/orders → returns JSON
       ↓
React Query:
  Store in cache: ['cache', 'orders', 'list'] = [order1, order2, ...]
       ↓
Component:
  Receives orders data
```

### User navigates away and returns:

```
Component:
  useOrders()
       ↓
React Query:
  Check cache: ['cache', 'orders', 'list']
       ↓ (FOUND! Still fresh)
Component:
  Receives cached data (no API call!) ⚡
```

---

## ⚠️ Common Mistakes

### ❌ Wrong: Mixing cache keys with API routes
```typescript
// DON'T DO THIS
queryKey: ['/api/v1/orders']  // This is an API route, not a cache key!
```

### ✅ Correct: Separate cache keys and API routes
```typescript
// Cache key (for React Query)
queryKey: ['cache', 'orders', 'list']

// API route (for HTTP request)
queryFn: () => apiClient.getOrders()  // Calls /api/v1/orders
```

---

## 🎯 Remember

| Aspect | Cache Keys | API Endpoints |
|--------|-----------|---------------|
| **Format** | Array: `['cache', 'orders']` | String: `/api/v1/orders` |
| **Location** | Browser memory | Backend server |
| **Purpose** | Identify cached data | Fetch data from server |
| **Defined in** | `lib/hooks/*.ts` | `lib/api.ts` |
| **Used by** | React Query | HTTP fetch/axios |
| **Prefix** | `'cache'` | `/api/v1/` |

---

## 💡 Why `'cache'` Prefix?

Without it, developers might confuse:
- `['orders']` with `/orders`
- Cache management with API routing

With `'cache'` prefix:
- `['cache', 'orders']` is obviously cache-related
- `/api/v1/orders` is obviously an API endpoint
- No confusion! 🎉
