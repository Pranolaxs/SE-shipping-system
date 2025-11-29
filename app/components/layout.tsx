'use client'

import { useState } from "react"
import { Sidebar } from "./sidebar"
import { Button } from "@/components/ui/button"
import { Menu, Bell, Settings, User, Package, Logs, } from "lucide-react"

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="min-h-screen bg-background w-full flex flex-col">
      {/* Header */}
        <header className="h-16 bg-background px-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className=""
            >
              <Logs className="h-5 w-5" />
            </Button>
            
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <Package className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg text-foreground">ShipFlow</span>
              </div>
          
          </div>
        </header>
        
        <div className="flex flex-1">
          <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
          
          {/* Main Content */}
          <main className="flex-1 p-6 bg-card rounded-tl-2xl">
            {children}
          </main>
        </div>
    </div>
  )
}