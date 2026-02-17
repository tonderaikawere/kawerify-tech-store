"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { usePathname } from "next/navigation"
import { Search, ShoppingCart, Menu, X, Heart, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { firebaseAuth } from "@/lib/firebase"
import { signOut } from "firebase/auth"
import { categories, getSearchSuggestions } from "@/lib/products-data"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const { totalItems } = useCart()
  const { user, isAdmin } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const desktopSearchWrapRef = useRef<HTMLDivElement | null>(null)
  const mobileSearchWrapRef = useRef<HTMLDivElement | null>(null)

  const normalizePath = (p?: string | null) => {
    if (!p) return ""
    if (p === "/") return "/"
    return p.endsWith("/") ? p.slice(0, -1) : p
  }

  const currentPath = normalizePath(pathname)

  const isActivePath = (href: string) => {
    const target = normalizePath(href)
    if (target === "/") return currentPath === "/"
    return currentPath === target
  }

  const isActiveCategory = (slug: string) => {
    const target = normalizePath(`/category/${slug}`)
    return currentPath === target
  }

  const logout = async () => {
    try {
      await signOut(firebaseAuth)
    } catch {
      // ignore
    }
  }

  const suggestions = useMemo(() => getSearchSuggestions(searchQuery), [searchQuery])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("kt_search_history")
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      if (Array.isArray(parsed)) {
        setSearchHistory(parsed.filter((v) => typeof v === "string").slice(0, 8))
      }
    } catch {
      setSearchHistory([])
    }
  }, [])

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!(e.target instanceof Node)) return

      const inDesktop = desktopSearchWrapRef.current?.contains(e.target) ?? false
      const inMobile = mobileSearchWrapRef.current?.contains(e.target) ?? false

      if (!inDesktop && !inMobile) {
        setSearchOpen(false)
      }
    }

    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return

    const onScroll = () => setMobileMenuOpen(false)
    window.addEventListener("scroll", onScroll, { passive: true })

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      window.removeEventListener("scroll", onScroll)
      document.body.style.overflow = prevOverflow
    }
  }, [mobileMenuOpen])

  const commitSearchHistory = (term: string) => {
    const normalized = term.trim()
    if (!normalized) return

    setSearchHistory((prev) => {
      const next = [normalized, ...prev.filter((x) => x.toLowerCase() !== normalized.toLowerCase())].slice(0, 8)
      try {
        window.localStorage.setItem("kt_search_history", JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = searchQuery.trim()
    if (!term) return

    commitSearchHistory(term)
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  const goToSearchTerm = (term: string) => {
    setSearchQuery(term)
    commitSearchHistory(term)
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex items-center justify-between py-4 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo.png"
              alt="Kawerify Tech"
              width={140}
              height={32}
              className="h-8 w-auto"
              priority
            />
          </Link>

          {/* Back to main site */}
          <a
            href="https://kawerifytech.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            Back to KawerifyTech.com
          </a>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl">
            <div className="relative w-full" ref={desktopSearchWrapRef}>
              <Input
                type="search"
                placeholder="Search for products, brands, and more..."
                className="w-full pr-12"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => setSearchOpen(true)}
              />
              <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-8">
                <Search className="h-4 w-4" />
              </Button>

              {searchOpen && (
                <div className="absolute top-full mt-2 w-full rounded-md border border-border bg-background shadow-lg overflow-hidden z-50">
                  {searchQuery.trim() ? (
                    <div className="p-2">
                      {suggestions.categories.length > 0 && (
                        <div className="pb-2">
                          <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Categories</p>
                          <div className="flex flex-wrap gap-2 px-2">
                            {suggestions.categories.map((c) => (
                              <Link
                                key={c.id}
                                href={`/category/${c.slug}`}
                                className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/70 transition-colors"
                                onClick={() => setSearchOpen(false)}
                              >
                                {c.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {suggestions.products.length > 0 ? (
                        <div>
                          <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Products</p>
                          <div className="max-h-80 overflow-auto">
                            {suggestions.products.map((p) => (
                              <Link
                                key={p.id}
                                href={`/product/${p.id}`}
                                className="flex items-center gap-3 px-2 py-2 rounded hover:bg-muted transition-colors"
                                onClick={() => setSearchOpen(false)}
                              >
                                <div className="relative h-10 w-10 rounded bg-muted overflow-hidden shrink-0">
                                  <Image
                                    src={p.images[0] || "/placeholder.jpg"}
                                    alt={p.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-foreground line-clamp-1">{p.name}</p>
                                  <p className="text-xs text-muted-foreground line-clamp-1">
                                    {p.category}
                                    {p.subcategory ? ` / ${p.subcategory}` : ""}
                                  </p>
                                </div>
                                <div className="text-sm font-semibold text-foreground">${p.price.toFixed(2)}</div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="px-2 py-4 text-sm text-muted-foreground">No suggestions found.</div>
                      )}
                    </div>
                  ) : searchHistory.length > 0 ? (
                    <div className="p-2">
                      <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Recent searches</p>
                      {searchHistory.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="w-full text-left px-2 py-2 rounded hover:bg-muted transition-colors text-sm"
                          onClick={() => goToSearchTerm(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-4 text-sm text-muted-foreground">Start typing to search products.</div>
                  )}
                </div>
              )}
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link href={user ? "/account" : `/login?next=${encodeURIComponent(pathname || "/")}`}>
              <Button variant="ghost" size="icon" aria-label={user ? "Account" : "Sign in"}>
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {isAdmin ? (
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="hidden md:inline-flex">
                  Admin
                </Button>
              </Link>
            ) : null}

            {user ? (
              <Button variant="ghost" size="sm" className="hidden md:inline-flex" onClick={logout}>
                Sign out
              </Button>
            ) : (
              <span className="hidden md:inline-flex" />
            )}

            <Link href="/wishlist">
              <Button variant="ghost" size="icon" className="relative" aria-label="Wishlist">
                <Heart className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="relative" ref={mobileSearchWrapRef}>
            <Input
              type="search"
              placeholder="Search products..."
              className="w-full pr-12"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
            />
            <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-8">
              <Search className="h-4 w-4" />
            </Button>

            {searchOpen && (
              <div className="absolute top-full mt-2 w-full rounded-md border border-border bg-background shadow-lg overflow-hidden z-50">
                {searchQuery.trim() ? (
                  <div className="p-2">
                    {suggestions.categories.length > 0 && (
                      <div className="pb-2">
                        <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Categories</p>
                        <div className="flex flex-wrap gap-2 px-2">
                          {suggestions.categories.map((c) => (
                            <Link
                              key={c.id}
                              href={`/category/${c.slug}`}
                              className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/70 transition-colors"
                              onClick={() => setSearchOpen(false)}
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {suggestions.products.length > 0 ? (
                      <div>
                        <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Products</p>
                        <div className="max-h-80 overflow-auto">
                          {suggestions.products.map((p) => (
                            <Link
                              key={p.id}
                              href={`/product/${p.id}`}
                              className="flex items-center gap-3 px-2 py-2 rounded hover:bg-muted transition-colors"
                              onClick={() => setSearchOpen(false)}
                            >
                              <div className="relative h-10 w-10 rounded bg-muted overflow-hidden shrink-0">
                                <Image
                                  src={p.images[0] || "/placeholder.jpg"}
                                  alt={p.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-foreground line-clamp-1">{p.name}</p>
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {p.category}
                                  {p.subcategory ? ` / ${p.subcategory}` : ""}
                                </p>
                              </div>
                              <div className="text-sm font-semibold text-foreground">${p.price.toFixed(2)}</div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="px-2 py-4 text-sm text-muted-foreground">No suggestions found.</div>
                    )}
                  </div>
                ) : searchHistory.length > 0 ? (
                  <div className="p-2">
                    <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Recent searches</p>
                    {searchHistory.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="w-full text-left px-2 py-2 rounded hover:bg-muted transition-colors text-sm"
                        onClick={() => goToSearchTerm(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-4 text-sm text-muted-foreground">Start typing to search products.</div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Desktop navigation */}
        <nav className="hidden md:block border-t border-border">
          <ul className="flex flex-wrap items-center gap-1 py-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  aria-current={isActiveCategory(category.slug) ? "page" : undefined}
                  className={`px-4 py-2 text-sm transition-colors whitespace-nowrap hover:text-primary ${
                    isActiveCategory(category.slug) ? "text-primary font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/wishlist"
                aria-current={isActivePath("/wishlist") ? "page" : undefined}
                className={`px-4 py-2 text-sm transition-colors whitespace-nowrap hover:text-primary ${
                  isActivePath("/wishlist") ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Wishlist
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                aria-current={isActivePath("/contact") ? "page" : undefined}
                className={`px-4 py-2 text-sm transition-colors whitespace-nowrap hover:text-primary ${
                  isActivePath("/contact") ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Contact Us
              </Link>
            </li>
        
          </ul>
        </nav>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-[60] bg-background">
            <div className="h-dvh flex flex-col">
              <div className="border-b border-border">
                <div className="container mx-auto px-4 sm:px-6">
                  <div className="flex items-center justify-between py-4">
                    <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
                      <Image
                        src="/logo.png"
                        alt="Kawerify Tech"
                        width={140}
                        height={32}
                        className="h-8 w-auto"
                        priority
                      />
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto">
                <div className="container mx-auto px-4 sm:px-6 py-4">
                  <div className="mb-4">
                    <a
                      href="https://kawerifytech.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-4 py-3 rounded-lg bg-muted hover:bg-muted/70 transition-colors text-sm font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Back to KawerifyTech.com
                    </a>
                  </div>

                  <div className="space-y-1">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/category/${category.slug}`}
                        aria-current={isActiveCategory(category.slug) ? "page" : undefined}
                        className={`block px-4 py-3 rounded-lg transition-colors hover:bg-muted ${
                          isActiveCategory(category.slug) ? "text-primary font-semibold" : "text-foreground"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {category.name}
                      </Link>
                    ))}
                    <Link
                      href="/wishlist"
                      aria-current={isActivePath("/wishlist") ? "page" : undefined}
                      className={`block px-4 py-3 rounded-lg transition-colors hover:bg-muted ${
                        isActivePath("/wishlist") ? "text-primary font-semibold" : "text-foreground"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Wishlist
                    </Link>
                    <Link
                      href="/contact"
                      aria-current={isActivePath("/contact") ? "page" : undefined}
                      className={`block px-4 py-3 rounded-lg transition-colors hover:bg-muted ${
                        isActivePath("/contact") ? "text-primary font-semibold" : "text-foreground"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
