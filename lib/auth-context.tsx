"use client"

import type React from "react"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { User } from "firebase/auth"
import { browserLocalPersistence, onAuthStateChanged, setPersistence } from "firebase/auth"
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where } from "firebase/firestore"
import { firebaseAuth, firestore } from "@/lib/firebase"

type AuthState = {
  user: User | null
  loading: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthState>({ user: null, loading: true, isAdmin: false })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  const normalizeEmailId = (email?: string | null) => {
    return (email || "").trim().toLowerCase()
  }

  useEffect(() => {
    let unsub: (() => void) | undefined
    setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {
      // ignore
    })

    unsub = onAuthStateChanged(firebaseAuth, async (u) => {
      setUser(u)
      setLoading(false)

      if (!u) {
        setIsAdmin(false)
        return
      }

      let adminStatus = false

      try {
        const adminSnap = await getDoc(doc(firestore, "admins", u.uid))
        if (adminSnap.exists()) {
          adminStatus = true
        } else {
          const emailId = normalizeEmailId(u.email)
          if (!emailId) {
            adminStatus = false
          } else {
            const emailSnap = await getDoc(doc(firestore, "adminEmails", emailId))
            if (emailSnap.exists()) {
              adminStatus = true
            } else {
              const adminsByEmailQ = query(
                collection(firestore, "admins"),
                where("email", "==", u.email || ""),
                limit(1),
              )
              const adminsByEmailSnap = await getDocs(adminsByEmailQ)
              if (!adminsByEmailSnap.empty) {
                adminStatus = true
              } else {
                const allowlistSnap = await getDoc(doc(firestore, "admins", "allowlist"))
                const emails = allowlistSnap.data()?.emails
                adminStatus = Array.isArray(emails) && emails.map(normalizeEmailId).includes(emailId)
              }
            }
          }
        }
      } catch {
        adminStatus = false
      }

      setIsAdmin(adminStatus)

      if (!adminStatus) {
        try {
          await setDoc(
            doc(firestore, "clients", u.uid),
            {
              uid: u.uid,
              email: u.email || null,
              displayName: u.displayName || null,
              photoURL: u.photoURL || null,
              lastLoginAt: new Date().toISOString(),
              lastLoginAtServer: serverTimestamp(),
            },
            { merge: true },
          )
        } catch {
          // ignore
        }
      }
    })

    return () => unsub()
  }, [])

  const value = useMemo(() => ({ user, loading, isAdmin }), [user, loading, isAdmin])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
