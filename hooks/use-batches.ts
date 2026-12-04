"use client"

import useSWR from "swr"
import {
     batches as mockBatches,
     type Batch,
} from "@/lib/mock-data"

export function useBatchesByMedicine(medicineId: string) {
     const { data, error, isLoading } = useSWR<Batch[]>(
          medicineId ? ["batches", medicineId] : null,
          () => mockBatches[medicineId] || [],
          {
               revalidateOnFocus: false,
          }
     )

     return {
          batches: data || [],
          isLoading,
          isError: error,
     }
}
