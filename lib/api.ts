const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

async function fetchAPI<T>(
     endpoint: string,
     options?: RequestInit
): Promise<T> {
     const url = `${API_BASE_URL}${endpoint}`

     try {
          const response = await fetch(url, {
               ...options,
               headers: {
                    'Content-Type': 'application/json',
                    ...options?.headers,
               },
          })

          if (!response.ok) {
               const error = await response.json().catch(() => ({ message: 'An error occurred' }))
               throw new Error(error.message || `HTTP ${response.status}`)
          }

          return response.json()
     } catch (error) {
          console.error(`API Error [${endpoint}]:`, error)
          throw error
     }
}

// Medicine API
export const medicineAPI = {
     // GET /api/medicines
     list: (params?: { category?: string; search?: string }) => {
          const queryString = new URLSearchParams(params as any).toString()
          return fetchAPI<Medicine[]>(`/medicines${queryString ? `?${queryString}` : ''}`)
     },

     // GET /api/medicines/:id
     get: (id: string) => fetchAPI<Medicine>(`/medicines/${id}`),

     // POST /api/medicines
     create: (data: Omit<Medicine, 'id' | 'createdAt'>) =>
          fetchAPI<Medicine>('/medicines', {
               method: 'POST',
               body: JSON.stringify(data),
          }),

     // PUT /api/medicines/:id
     update: (id: string, data: Partial<Medicine>) =>
          fetchAPI<Medicine>(`/medicines/${id}`, {
               method: 'PUT',
               body: JSON.stringify(data),
          }),

     // DELETE /api/medicines/:id
     delete: (id: string) =>
          fetchAPI<void>(`/medicines/${id}`, {
               method: 'DELETE',
          }),
}

// Batch API
export const batchAPI = {
     // GET /api/medicines/:medicineId/batches
     listByMedicine: (medicineId: string) =>
          fetchAPI<Batch[]>(`/medicines/${medicineId}/batches`),

     // GET /api/batches
     listAll: (params?: { status?: string }) => {
          const queryString = new URLSearchParams(params as any).toString()
          return fetchAPI<Batch[]>(`/batches${queryString ? `?${queryString}` : ''}`)
     },

     // POST /api/batches
     create: (data: Omit<Batch, 'id'>) =>
          fetchAPI<Batch>('/batches', {
               method: 'POST',
               body: JSON.stringify(data),
          }),
}

// Inventory API
export const inventoryAPI = {
     // GET /api/inventory
     list: (params?: { status?: string; category?: string }) => {
          const queryString = new URLSearchParams(params as any).toString()
          return fetchAPI<InventoryItem[]>(`/inventory${queryString ? `?${queryString}` : ''}`)
     },

     // POST /api/inventory/adjust
     adjust: (data: { medicineId: string; batchId: string; quantity: number; reason: string }) =>
          fetchAPI<void>('/inventory/adjust', {
               method: 'POST',
               body: JSON.stringify(data),
          }),
}

// Alerts API
export const alertsAPI = {
     // GET /api/alerts
     list: (params?: { type?: string }) => {
          const queryString = new URLSearchParams(params as any).toString()
          return fetchAPI<Alert[]>(`/alerts${queryString ? `?${queryString}` : ''}`)
     },
}

// Types
export interface Medicine {
     id: string
     brandName: string
     genericName: string
     category: string
     dosageForm: string
     strength: string
     strengthUnit: string
     packagingUnit: string
     manufacturer: string
     purchasePrice: number
     sellingPrice: number
     minimumStockLevel: number
     barcode?: string
     description?: string
     createdAt: string
}

export interface Batch {
     id?: string
     medicineId: string
     batchNumber: string
     expiryDate: string
     quantity: number
     receivedDate: string
     supplier: string
     location?: string
     cost?: number
     status: "active" | "expired" | "empty" | "quarantine"
}

export interface InventoryItem extends Medicine {
     totalStock: number
     batchCount: number
     nearestExpiry: string | null
     stockValue: number
     status: "in-stock" | "low" | "out" | "expiry-soon"
}

export interface Alert {
     id: string
     type: "low-stock" | "out-of-stock" | "near-expiry" | "expired"
     medicineId: string
     medicineName: string
     detail: string
     currentStock: number
     pendingPurchase: string | null
     suggestedReorder: string
     batchNumber?: string
     daysUntilExpiry?: number
}