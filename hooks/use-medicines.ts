"use client"
import useSWR from 'swr'
import { medicineAPI, type Medicine } from '@/lib/api'
import { medicines as mockMedicines } from '@/lib/mock-data'

export function useMedicines(params?: { category?: string; search?: string }) {
     const { data, error, isLoading, mutate } = useSWR<Medicine[]>(
          ['medicines', params],
          async () => {
               try {
                    return await medicineAPI.list(params)
               } catch (err) {
                    // fallback to mock data bc backend is not running yet
                    console.warn("API fetch failed, falling back to mock data:", err)
                    return mockMedicines
               }
          },
          {
               revalidateOnFocus: false,
               dedupingInterval: 10000,
          }
     )

     return {
          medicines: data || mockMedicines,
          isLoading,
          isError: error,
          mutate,
     }
}

export function useMedicine(id: string) {
     const { data, error, isLoading } = useSWR<Medicine>(
          id ? ['medicine', id] : null,
          async () => {
               try {
                    return await medicineAPI.get(id)
               } catch (err) {
                    console.warn("API fetch failed, falling back to mock data:", err)
                    return mockMedicines.find(m => m.id === id) || null
               }
          },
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