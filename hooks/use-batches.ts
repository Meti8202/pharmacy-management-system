"use client"
import useSWR from 'swr'
import { batchAPI, type Batch } from '@/lib/api'
import { batches as mockBatches } from '@/lib/mock-data'

export function useBatchesByMedicine(medicineId: string) {
     const { data, error, isLoading } = useSWR<Batch[]>(
          medicineId ? ['batches', medicineId] : null,
          async () => {
               try {
                    return await batchAPI.listByMedicine(medicineId)
               } catch (err) {
                    console.warn("API fetch failed, falling back to mock data:", err)
                    return mockBatches[medicineId] || []
               }
          },
          { revalidateOnFocus: false }
     )

     return {
          batches: data || (mockBatches[medicineId] || []),
          isLoading,
          isError: error,
     }
}