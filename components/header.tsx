"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Camera, ChevronDown, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="bg-black text-white">
      {/* Top bar with logo, search, and auth buttons */}
      <div className="border-b border-zinc-800">
        <div className="container mx-auto flex h-16 items-center justify-between gap-2 md:gap-4 px-4">
          <div className="flex items-center gap-2 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="relative h-8 w-8">
                <div className="h-8 w-8 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">H</span>
                </div>
              </div>
              <span className="text-lg md:text-xl font-bold tracking-tight">HobbyVids</span>
            </Link>
          </div>

          <div className="relative flex-1 max-w-xl hidden sm:block">
            <Input
              placeholder="Search..."
              className="w-full bg-zinc-900 border-zinc-700 text-white pl-4 pr-20 h-10 rounded-full"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <Button size="icon" variant="ghost" className="h-7 w-7 text-zinc-400 hover:text-white">
                <Camera className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:text-red-400">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-2">
            <Button size="icon" variant="ghost" className="sm:hidden text-red-500">
              <Search className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-zinc-700 text-white hover:bg-zinc-800 hidden sm:inline-flex"
              asChild
            >
              <Link href="/auth/login">Login</Link>
            </Button>
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs md:text-sm" asChild>
              <Link href="/auth/register">Sign Up</Link>
            </Button>
            <div className="h-8 w-8 rounded-full bg-zinc-700 flex items-center justify-center ml-1 md:ml-2 hidden sm:flex">
              <span className="text-xs">👤</span>
            </div>
          </div>
        </div>
      </div>

      <nav className="border-b border-zinc-800 hidden md:block">
        <div className="container mx-auto px-4">
          <ul className="flex items-center justify-center gap-1 h-12 overflow-x-auto">
            <li>
              <Link
                href="/videos"
                className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Videos
              </Link>
            </li>
            <li>
              <Link
                href="/images"
                className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Images
              </Link>
            </li>
            <li>
              <Link
                href="/categories"
                className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Categories
              </Link>
            </li>
            <li>
              <Link
                href="/groups"
                className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Groups
              </Link>
            </li>
            <li>
              <Link
                href="/galleries"
                className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Galleries
              </Link>
            </li>
            <li>
              <button className="px-4 py-3 text-sm font-medium hover:text-red-500 transition-colors flex items-center gap-1 whitespace-nowrap">
                Community
                <ChevronDown className="h-4 w-4" />
              </button>
            </li>
            <li>
              <Link
                href="/upload"
                className="px-4 py-3 text-sm font-medium text-red-500 hover:text-red-400 transition-colors whitespace-nowrap"
              >
                Upload
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {mobileMenuOpen && (
        <nav className="border-b border-zinc-800 md:hidden bg-zinc-900">
          <div className="container mx-auto px-4 py-2">
            <ul className="flex flex-col gap-1">
              <li>
                <Link
                  href="/videos"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/images"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Images
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/groups"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Groups
                </Link>
              </li>
              <li>
                <Link
                  href="/galleries"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Galleries
                </Link>
              </li>
              <li>
                <Link
                  href="/forum"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Community
                </Link>
              </li>
              <li>
                <Link
                  href="/upload"
                  className="block px-4 py-3 text-sm font-medium text-red-500 hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Upload
                </Link>
              </li>
              <li className="border-t border-zinc-800 mt-2 pt-2">
                <Link
                  href="/auth/login"
                  className="block px-4 py-3 text-sm font-medium hover:bg-zinc-800 rounded transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      )}

      {/* Promotional banner */}
      <div className="bg-zinc-900 border-b border-zinc-800">
        <div className="container mx-auto px-4 py-2 text-center text-xs md:text-sm text-zinc-400">
          Santa knows where you want your present!
        </div>
      </div>
    </header>
  )
}
