"use client"
import { SWRConfig } from 'swr'

export function Providers({ children }: { children: React.ReactNode }) {
     return (
          <SWRConfig
               value={{
                    revalidateOnFocus: false,
                    dedupingInterval: 10000,
                    onError: (error: any, key: any) => {
                         console.error(`SWR Error [${key}]:`, error)
                    },
               }}
          >
               {children}
          </SWRConfig>
     )
}