import { useVote } from '../context/VoteContext'

export default function NomineeCard({ nominee, categoryId, showVotes = false }) {
    const { selections, selectNominee } = useVote()
    const isSelected = selections[categoryId] === nominee.id

    const handleClick = () => {
        selectNominee(categoryId, nominee.id)
    }

    return (
        <div
            className={`nominee-card ${isSelected ? 'selected' : ''}`}
            onClick={handleClick}
        >
            <img
                src={nominee.url_avatar}
                alt={nominee.user_name}
                className="nominee-avatar"
            />
            <div className="nominee-info">
                <div className="nominee-name">{nominee.user_name}</div>
                <div className="nominee-role">{nominee.role}</div>
                {nominee.description && (
                    <div className="nominee-description" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {nominee.description}
                    </div>
                )}
            </div>
            {showVotes && (
                <div className="nominee-votes">
                    <div className="nominee-vote-count">{nominee.vote_count || 0}</div>
                    <div className="nominee-vote-label">votes</div>
                </div>
            )}
            <div className="check-icon">
                {isSelected && '✓'}
            </div>
        </div>
    )
}
