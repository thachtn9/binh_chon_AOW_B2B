import { createContext, useContext, useState, useEffect } from 'react'
import { supabase, isDemoMode } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // If in demo mode, skip Supabase auth check
        if (isDemoMode) {
            // Check if there's a saved demo user in localStorage
            const savedUser = localStorage.getItem('demoUser')
            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser))
                } catch (e) {
                    console.error('Error parsing saved user:', e)
                }
            }
            setLoading(false)
            return
        }

        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [])

    const signInWithGoogle = async () => {
        if (isDemoMode) {
            signInDemo()
            return
        }
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin,
                queryParams: {
                    access_type: 'offline',
                    prompt: 'consent',
                },
            }
        })
        if (error) {
            console.error('Error signing in with Google:', error)
            throw error
        }
    }

    const signOut = async () => {
        if (isDemoMode) {
            setUser(null)
            localStorage.removeItem('demoUser')
            return
        }
        const { error } = await supabase.auth.signOut()
        if (error) {
            console.error('Error signing out:', error)
            throw error
        }
    }

    // For demo mode without Supabase
    const signInDemo = () => {
        const demoUser = {
            id: 'demo-user',
            email: 'demo@iscgp.com',
            user_metadata: {
                full_name: 'Demo User',
                avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Demo'
            }
        }
        setUser(demoUser)
        localStorage.setItem('demoUser', JSON.stringify(demoUser))
    }

    const value = {
        user,
        loading,
        signInWithGoogle,
        signOut,
        signInDemo,
        isDemoMode,
        // User info helpers
        userName: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User',
        userEmail: user?.email || '',
        userAvatar: user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
