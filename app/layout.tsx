import type { Metadata } from 'next'
import { Kanit } from 'next/font/google'
import './globals.css'
import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from 'next-themes'
import { ClientWrapper } from './components/client-wrapper'
import { AuthProvider } from '@/lib/auth-context'

const kanit = Kanit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700']
})

export const metadata: Metadata = {
  title: 'ShipFlow Pro - Shipping Management System',
  description: 'Professional shipping management system for tracking vehicles, shipments, and customers',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={kanit.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <ClientWrapper>
              <TooltipProvider>
                {children}
                <Toaster />
                <Sonner />
              </TooltipProvider>
            </ClientWrapper>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}