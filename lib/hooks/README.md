# API/Data Hooks

This directory contains **React Query hooks** for backend API interactions.

## Current Hooks

### Orders
- `useOrders()` - Fetch all orders
- `useOrder(id)` - Fetch single order
- `useOrdersByCustomer(customerId)` - Fetch orders by customer
- `useCreateOrder()` - Create new order
- `useUpdateOrder()` - Update existing order
- `useDeleteOrder()` - Delete order

### Customers
- `useCustomers()` - Fetch all customers
- `useCustomer(id)` - Fetch single customer
- `useCreateCustomer()` - Create new customer
- `useUpdateCustomer()` - Update existing customer
- `useDeleteCustomer()` - Delete customer

## Convention

- Use **PascalCase** naming: `useFeatureName.ts`
- All hooks use React Query (`useQuery`, `useMutation`)
- Follow the pattern in existing files
- Export query keys for cache management

## Usage Example

```typescript
import { useOrders, useCreateOrder } from '@/lib/hooks';

function OrdersPage() {
  const { data: orders, isLoading, error } = useOrders();
  const createOrder = useCreateOrder();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {orders.map(order => (
        <OrderCard key={order.ID} order={order} />
      ))}
    </div>
  );
}
```

## Creating New Hooks

1. Copy pattern from `useOrders.ts` or `useCustomers.ts`
2. Define query keys object with `'cache'` namespace
3. Create query hooks (useXXX)
4. Create mutation hooks (useCreateXXX, useUpdateXXX, useDeleteXXX)
5. Export in `index.ts`

## Query Key Pattern

**IMPORTANT:** Query keys use `'cache'` namespace to distinguish from API routes.

```typescript
// CACHE KEYS - NOT API ENDPOINTS
// These are used by React Query for caching data in memory
// Backend API routes are defined in apiClient (e.g., /api/v1/entities)
export const entityKeys = {
  all: ['cache', 'entities'] as const,
  lists: () => [...entityKeys.all, 'list'] as const,
  list: (filters: string) => [...entityKeys.lists(), { filters }] as const,
  details: () => [...entityKeys.all, 'detail'] as const,
  detail: (id: number) => [...entityKeys.details(), id] as const,
};
```

### Cache Key Examples:
- `['cache', 'orders']` - All orders cache
- `['cache', 'orders', 'list']` - Orders list cache
- `['cache', 'orders', 'detail', 123]` - Order 123 cache

### vs Backend API Routes:
- `/api/v1/orders` - Backend endpoint
- `/api/v1/orders/123` - Backend endpoint for order 123

The `'cache'` prefix makes it crystal clear these are for React Query's in-memory cache, not API URLs!

## Mutations Auto-Invalidate Cache

After creating/updating/deleting, the cache automatically refetches:

```typescript
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (order: CreateOrderRequest) => apiClient.createOrder(order),
    onSuccess: () => {
      // Automatically refetch orders list
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
    },
  });
}
```

## Hierarchical Cache Invalidation

The `'cache'` namespace enables smart cache invalidation:

```typescript
// Invalidate ALL orders-related cache
queryClient.invalidateQueries({ queryKey: ['cache', 'orders'] })
// Clears: list, details, customer-specific orders

// Invalidate ONLY orders list
queryClient.invalidateQueries({ queryKey: ['cache', 'orders', 'list'] })
// Keeps: individual order details cached

// Invalidate specific order
queryClient.invalidateQueries({ queryKey: ['cache', 'orders', 'detail', 123] })
// Keeps: list and other orders cached
```

## UI/Utility Hooks

For non-API hooks (use-mobile, use-toast), see:
→ **`hooks/`** directory (root level)


## Example Data flow

  Initial Fetch:

  1. Component renders
     useQuery({ queryKey: ['cache', 'orders'] })
          ↓
  2. QueryClient checks cache
     Cache key: ['cache', 'orders']
     Status: NOT FOUND
          ↓
  3. Execute queryFn
     apiClient.getOrders()
          ↓
  4. Fetch from API
     GET /api/v1/orders
          ↓
  5. Store in cache
     ['cache', 'orders'] = [{...}, {...}]
          ↓
  6. Return to component
     data = [{...}, {...}]

  Second Fetch (Within staleTime):

  1. Component renders again
     useQuery({ queryKey: ['cache', 'orders'] })
          ↓
  2. QueryClient checks cache
     Cache key: ['cache', 'orders']
     Status: FOUND & FRESH
          ↓
  3. Return cached data immediately
     (NO API CALL!) ⚡