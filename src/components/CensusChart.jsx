import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

/**
 * Census Data Visualization Component
 * Renders bar/pie charts for census data comparisons
 */
const CensusChart = ({ type = 'bar', data, title, metric = 'population' }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (!chartRef.current || !data || data.length === 0) return;

        // Destroy existing chart
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        const ctx = chartRef.current.getContext('2d');

        // Prepare chart data
        const labels = data.map(d => d.name);
        const values = data.map(d => d[metric] || 0);

        // Color palette
        const colors = [
            'rgba(99, 102, 241, 0.8)',   // Indigo
            'rgba(139, 92, 246, 0.8)',   // Purple
            'rgba(236, 72, 153, 0.8)',   // Pink
            'rgba(14, 165, 233, 0.8)',   // Sky
            'rgba(34, 197, 94, 0.8)',    // Green
            'rgba(234, 179, 8, 0.8)',    // Yellow
            'rgba(249, 115, 22, 0.8)',   // Orange
            'rgba(239, 68, 68, 0.8)',    // Red
            'rgba(168, 85, 247, 0.8)',   // Violet
            'rgba(20, 184, 166, 0.8)',   // Teal
        ];

        const borderColors = colors.map(c => c.replace('0.8', '1'));

        const chartConfig = {
            type: type === 'pie' ? 'pie' : 'bar',
            data: {
                labels,
                datasets: [{
                    label: formatMetricLabel(metric),
                    data: values,
                    backgroundColor: colors.slice(0, values.length),
                    borderColor: borderColors.slice(0, values.length),
                    borderWidth: 2,
                    borderRadius: type === 'bar' ? 8 : 0,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: type === 'pie',
                        position: 'bottom',
                        labels: {
                            color: '#e2e8f0',
                            font: { size: 12 }
                        }
                    },
                    title: {
                        display: !!title,
                        text: title,
                        color: '#f1f5f9',
                        font: { size: 16, weight: 'bold' }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#f1f5f9',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(99, 102, 241, 0.5)',
                        borderWidth: 1,
                        callbacks: {
                            label: (context) => {
                                const value = context.raw;
                                return ` ${formatValue(value, metric)}`;
                            }
                        }
                    }
                },
                scales: type === 'bar' ? {
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    y: {
                        ticks: {
                            color: '#94a3b8',
                            callback: (value) => formatShortNumber(value)
                        },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                } : {}
            }
        };

        chartInstance.current = new Chart(ctx, chartConfig);

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data, type, title, metric]);

    return (
        <div className="census-chart">
            <canvas ref={chartRef} />
        </div>
    );
};

// Helper functions
function formatMetricLabel(metric) {
    const labels = {
        population: 'Population',
        literacy_rate: 'Literacy Rate (%)',
        sex_ratio: 'Sex Ratio',
        households: 'Households',
        sc_population: 'SC Population',
        st_population: 'ST Population',
        total_workers: 'Total Workers'
    };
    return labels[metric] || metric;
}

function formatValue(value, metric) {
    if (metric === 'literacy_rate') return `${value}%`;
    if (metric === 'sex_ratio') return `${value} per 1000`;
    return formatIndianNumber(value);
}

function formatIndianNumber(num) {
    if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(2)} L`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
}

function formatShortNumber(num) {
    if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(0)}L`;
    return num.toLocaleString('en-IN');
}

export default CensusChart;
