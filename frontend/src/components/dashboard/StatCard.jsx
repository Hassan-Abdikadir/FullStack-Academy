import React from 'react';

const StatCard = ({ title, value, icon, color, trend }) => {
    return (
        <div className="stat-card" style={{ 
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '20px',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
        }}>
            <div className="stat-icon-wrapper" style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: `${color}15`,
                color: color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {icon}
            </div>
            <div className="stat-info">
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, display: 'block', marginBottom: '4px' }}>
                    {title}
                </span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff' }}>{value}</span>
                    {trend && (
                        <span style={{ color: trend > 0 ? '#22c55e' : '#f74753', fontSize: '0.75rem', fontWeight: 600 }}>
                            {trend > 0 ? '+' : ''}{trend}%
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StatCard;
