import React from 'react';
import {
    BarChart3, Users, BookOpen, Map, FileText,
    HelpCircle, ExternalLink, TrendingUp, Building2
} from 'lucide-react';

/**
 * Quick Actions and Resource Links Component
 * Provides one-click access to common queries and external resources
 */
const QuickActions = ({ onQueryClick }) => {
    const quickQueries = [
        { icon: Users, label: 'State Population', query: 'What is the total population of Karnataka?' },
        { icon: TrendingUp, label: 'Highest Literacy', query: 'Which district has the highest literacy rate?' },
        { icon: BarChart3, label: 'Compare Districts', query: 'Compare Bangalore and Mysore population' },
        { icon: Building2, label: 'Urban vs Rural', query: 'Show rural vs urban population in Karnataka' },
    ];

    const resources = [
        {
            icon: Users,
            label: 'Population Finder',
            url: 'https://censusindia.gov.in/census.website/data/population-finder',
            desc: 'Village/District data'
        },
        {
            icon: FileText,
            label: 'Census Tables',
            url: 'https://censusindia.gov.in/census.website/data/census-tables',
            desc: '2011, 2001, 1991'
        },
        {
            icon: BarChart3,
            label: 'Visualizations',
            url: 'https://censusindia.gov.in/census.website/data/data-visualizations',
            desc: 'Charts & Maps'
        },
        {
            icon: BookOpen,
            label: 'Digital Library',
            url: 'https://censusindia.gov.in/nada/index.php/home',
            desc: 'Census materials'
        },
        {
            icon: Map,
            label: 'District Handbooks',
            url: 'https://karnataka.census.gov.in/districtcensus.php',
            desc: '2001 & 2011'
        },
        {
            icon: HelpCircle,
            label: 'Census FAQs',
            url: 'https://censusindia.gov.in/census.website/CENSUS_ques',
            desc: '1872-2011'
        },
    ];

    return (
        <div className="quick-actions">
            <div className="quick-queries">
                <h4>🚀 Quick Queries</h4>
                <div className="query-buttons">
                    {quickQueries.map((item, idx) => (
                        <button
                            key={idx}
                            className="query-btn"
                            onClick={() => onQueryClick(item.query)}
                        >
                            <item.icon size={16} />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="resource-links">
                <h4>📚 Official Resources</h4>
                <div className="resource-grid">
                    {resources.map((item, idx) => (
                        <a
                            key={idx}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resource-card"
                        >
                            <item.icon size={20} />
                            <div>
                                <span className="resource-label">{item.label}</span>
                                <span className="resource-desc">{item.desc}</span>
                            </div>
                            <ExternalLink size={14} />
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default QuickActions;
