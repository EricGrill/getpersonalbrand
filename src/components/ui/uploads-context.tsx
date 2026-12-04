"use client"

import { createContext, useContext, type ReactNode } from "react"

// Whether image uploads are configured. The server decides (it alone can see BLOB_READ_WRITE_TOKEN)
// and passes a boolean down, so no secret or secret-derived env read ever reaches the client bundle.
const UploadsEnabledContext = createContext(false)

export function UploadsEnabledProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <UploadsEnabledContext.Provider value={enabled}>{children}</UploadsEnabledContext.Provider>
}

export function useUploadsEnabled(): boolean {
  return useContext(UploadsEnabledContext)
}
