import { createContext, useContext, useState, useEffect } from 'react'
import { formatCurrency, categories, sampleNominees } from '../lib/supabase'

const VoteContext = createContext({})

const VOTE_COST = 10000 // 10k VND per vote session (all categories)

// Calculate total required selections (including sub-categories)
const getTotalRequiredSelections = () => {
    let count = 0
    categories.forEach(cat => {
        if (cat.sub_categories) {
            count += cat.sub_categories.length
        } else {
            count += 1
        }
    })
    return count
}

const TOTAL_CATEGORIES = getTotalRequiredSelections() // 8 total (3 for Star Performer + 5 others)

export function VoteProvider({ children }) {
    const [selections, setSelections] = useState({}) // { categoryId or subCategoryId: nomineeId }
    const [voteHistory, setVoteHistory] = useState([])
    const [totalPrize, setTotalPrize] = useState(0)
    const [totalVotes, setTotalVotes] = useState(0)

    // Load saved data from localStorage
    useEffect(() => {
        const savedHistory = localStorage.getItem('voteHistory')
        const savedTotalPrize = localStorage.getItem('totalPrize')
        const savedTotalVotes = localStorage.getItem('totalVotes')

        if (savedHistory) {
            try {
                setVoteHistory(JSON.parse(savedHistory))
            } catch (e) {
                console.error('Error parsing vote history:', e)
            }
        }

        if (savedTotalPrize) {
            setTotalPrize(parseInt(savedTotalPrize) || 0)
        }

        if (savedTotalVotes) {
            setTotalVotes(parseInt(savedTotalVotes) || 0)
        }
    }, [])

    // Select a nominee for a category or sub-category
    const selectNominee = (categoryId, nomineeId) => {
        setSelections(prev => ({
            ...prev,
            [categoryId]: nomineeId
        }))
    }

    // Clear selection for a category
    const clearSelection = (categoryId) => {
        setSelections(prev => {
            const newSelections = { ...prev }
            delete newSelections[categoryId]
            return newSelections
        })
    }

    // Clear all selections
    const clearAllSelections = () => {
        setSelections({})
    }

    // Get all required selection IDs (including sub-categories)
    const getAllRequiredSelectionIds = () => {
        const ids = []
        categories.forEach(cat => {
            if (cat.sub_categories) {
                cat.sub_categories.forEach(sub => ids.push(sub.id))
            } else {
                ids.push(cat.id)
            }
        })
        return ids
    }

    // Check if all categories are selected (including sub-categories)
    const isAllSelected = () => {
        const requiredIds = getAllRequiredSelectionIds()
        return requiredIds.every(id => selections[id])
    }

    // Get remaining categories/sub-categories to select
    const getRemainingItems = () => {
        const remaining = []
        categories.forEach(cat => {
            if (cat.sub_categories) {
                cat.sub_categories.forEach(sub => {
                    if (!selections[sub.id]) {
                        remaining.push({
                            id: sub.id,
                            name: `${cat.name} - ${sub.name}`,
                            icon: cat.icon
                        })
                    }
                })
            } else {
                if (!selections[cat.id]) {
                    remaining.push({
                        id: cat.id,
                        name: cat.name,
                        icon: cat.icon
                    })
                }
            }
        })
        return remaining
    }

    // Submit all votes
    const submitVotes = (user) => {
        // Validate all categories are selected
        if (!isAllSelected()) {
            const remaining = getRemainingItems()
            const names = remaining.map(c => `${c.icon} ${c.name}`).join(', ')
            throw new Error(`Vui lòng bình chọn tất cả hạng mục. Còn thiếu: ${names}`)
        }

        const votes = Object.entries(selections).map(([categoryId, nomineeId]) => {
            // Find category or sub-category info
            let categoryName = ''
            let categoryIcon = ''

            for (const cat of categories) {
                if (cat.id === categoryId) {
                    categoryName = cat.name
                    categoryIcon = cat.icon
                    break
                }
                if (cat.sub_categories) {
                    const sub = cat.sub_categories.find(s => s.id === categoryId)
                    if (sub) {
                        categoryName = `${cat.name} - ${sub.name}`
                        categoryIcon = cat.icon
                        break
                    }
                }
            }

            const nominee = sampleNominees.find(n => n.id === nomineeId)
            return {
                category_id: categoryId,
                category_name: categoryName,
                category_icon: categoryIcon,
                nominee_id: nomineeId,
                nominee_name: nominee?.user_name,
                nominee_avatar: nominee?.url_avatar
            }
        })

        const voteSession = {
            id: Date.now().toString(),
            voter_email: user?.email || 'anonymous',
            voter_name: user?.user_metadata?.full_name || 'Anonymous',
            votes,
            total_categories: votes.length,
            total_amount: VOTE_COST, // Fixed 10k per session
            created_at: new Date().toISOString()
        }

        // Update state
        const newHistory = [voteSession, ...voteHistory]
        const newTotalPrize = totalPrize + VOTE_COST
        const newTotalVotes = totalVotes + 1 // Count as 1 vote session

        setVoteHistory(newHistory)
        setTotalPrize(newTotalPrize)
        setTotalVotes(newTotalVotes)
        setSelections({})

        // Save to localStorage
        localStorage.setItem('voteHistory', JSON.stringify(newHistory))
        localStorage.setItem('totalPrize', newTotalPrize.toString())
        localStorage.setItem('totalVotes', newTotalVotes.toString())

        return voteSession
    }

    // Get user's vote history
    const getUserHistory = (userEmail) => {
        return voteHistory.filter(session => session.voter_email === userEmail)
    }

    // Get user's total spent
    const getUserTotalSpent = (userEmail) => {
        return getUserHistory(userEmail).reduce((sum, session) => sum + session.total_amount, 0)
    }

    const value = {
        selections,
        selectNominee,
        clearSelection,
        clearAllSelections,
        submitVotes,
        voteHistory,
        getUserHistory,
        getUserTotalSpent,
        totalPrize,
        totalVotes,
        VOTE_COST,
        TOTAL_CATEGORIES,
        // Computed values
        selectedCount: Object.keys(selections).length,
        isAllSelected: isAllSelected(),
        remainingItems: getRemainingItems(),
        remainingCount: TOTAL_CATEGORIES - Object.keys(selections).length,
        voteAmount: VOTE_COST, // Fixed 10k per session
        voteAmountFormatted: formatCurrency(VOTE_COST)
    }

    return (
        <VoteContext.Provider value={value}>
            {children}
        </VoteContext.Provider>
    )
}

export function useVote() {
    const context = useContext(VoteContext)
    if (!context) {
        throw new Error('useVote must be used within a VoteProvider')
    }
    return context
}
