"use client"

import useSWR from "swr"
import {
     medicines as mockMedicines,
     getMedicineById,
     type Medicine,
} from "@/lib/mock-data"

interface MedicineParams {
     category?: string
     search?: string
}

// local data fetcher until backend is ready
async function fetchMedicines(
     params?: MedicineParams
): Promise<Medicine[]> {
     let result = [...mockMedicines]

     if (params?.category && params.category !== "All categories") {
          result = result.filter(
               (medicine) => medicine.category === params.category
          )
     }

     if (params?.search) {
          const searchTerm = params.search.toLowerCase()

          result = result.filter(
               (medicine) =>
                    medicine.brandName.toLowerCase().includes(searchTerm) ||
                    medicine.genericName.toLowerCase().includes(searchTerm) ||
                    medicine.id.toLowerCase().includes(searchTerm)
          )
     }

     return result
}

async function fetchMedicine(
     id: string
): Promise<Medicine | undefined> {
     return getMedicineById(id)
}

export function useMedicines(params?: MedicineParams) {
     const { data, error, isLoading, mutate } = useSWR<Medicine[]>(
          ["medicines", params],
          () => fetchMedicines(params),
          {
               revalidateOnFocus: false,
               dedupingInterval: 10000,
          }
     )

     return {
          medicines: data || [],
          isLoading,
          isError: error,
          mutate,
     }
}

export function useMedicine(id: string) {
     const { data, error, isLoading } = useSWR<Medicine | undefined>(
          id ? ["medicine", id] : null,
          () => fetchMedicine(id),
          {
               revalidateOnFocus: false,
          }
     )

     return {
          medicine: data,
          isLoading,
          isError: error,
     }
}
