/**
 * Enhanced NLP Module for Karnataka Census Chatbot
 * Provides intelligent query understanding and response generation
 */

// =============================================
// KNOWLEDGE BASE
// =============================================

// District synonyms and alternate names
const DISTRICT_ALIASES = {
    'bangalore': ['bangalore', 'bengaluru', 'blr', 'blore', 'bangalore urban'],
    'bangalore rural': ['bangalore rural', 'bengaluru rural'],
    'mysore': ['mysore', 'mysuru'],
    'belgaum': ['belgaum', 'belagavi'],
    'gulbarga': ['gulbarga', 'kalaburagi'],
    'bijapur': ['bijapur', 'vijayapura'],
    'bellary': ['bellary', 'ballari'],
    'shimoga': ['shimoga', 'shivamogga'],
    'tumkur': ['tumkur', 'tumakuru'],
    'dharwad': ['dharwad', 'dharwar', 'hubli-dharwad', 'hubli dharwad'],
    'dakshina kannada': ['dakshina kannada', 'mangalore', 'mangaluru', 'south kanara', 'dk'],
    'uttara kannada': ['uttara kannada', 'karwar', 'north kanara', 'uk'],
    'chikmagalur': ['chikmagalur', 'chikkamagaluru'],
    'chamarajanagar': ['chamarajanagar', 'chamrajnagar', 'chamarajanagara'],
    'ramanagara': ['ramanagara', 'ramanagar'],
    'chikkaballapur': ['chikkaballapur', 'chikballapur'],
    'yadgir': ['yadgir', 'yadagir'],
    'karnataka': ['karnataka', 'state', 'overall', 'whole state', 'entire state']
};

// All searchable district names
const ALL_DISTRICTS = [
    'karnataka', 'belgaum', 'bagalkot', 'bijapur', 'bidar', 'raichur', 'koppal',
    'gadag', 'dharwad', 'uttara kannada', 'haveri', 'bellary', 'chitradurga',
    'davanagere', 'shimoga', 'udupi', 'chikmagalur', 'tumkur', 'bangalore',
    'bangalore rural', 'kolar', 'chikkaballapur', 'ramanagara', 'mandya',
    'mysore', 'hassan', 'dakshina kannada', 'kodagu', 'chamarajanagar',
    'gulbarga', 'yadgir'
];

// Metric information with display names and descriptions
const METRICS = {
    population: {
        keys: ['population', 'people', 'inhabitants', 'total population', 'how many people', 'headcount'],
        display: 'Total Population',
        field: 'population',
        format: 'number'
    },
    male_population: {
        keys: ['male population', 'men', 'males', 'male count', 'how many men', 'boys'],
        display: 'Male Population',
        field: 'male_population',
        format: 'number'
    },
    female_population: {
        keys: ['female population', 'women', 'females', 'female count', 'how many women', 'girls'],
        display: 'Female Population',
        field: 'female_population',
        format: 'number'
    },
    literacy_rate: {
        keys: ['literacy rate', 'literacy', 'literate', 'education rate', 'educated', 'can read', 'literacy percentage'],
        display: 'Literacy Rate',
        field: 'literacy_rate',
        format: 'percentage'
    },
    sex_ratio: {
        keys: ['sex ratio', 'gender ratio', 'women per 1000', 'female ratio', 'gender balance'],
        display: 'Sex Ratio',
        field: 'sex_ratio',
        format: 'ratio',
        description: 'females per 1000 males'
    },
    households: {
        keys: ['households', 'homes', 'houses', 'families', 'dwelling'],
        display: 'Households',
        field: 'households',
        format: 'number'
    },
    sc_population: {
        keys: ['sc', 'scheduled caste', 'scheduled castes', 'dalit', 'sc population'],
        display: 'SC Population',
        field: 'sc_population',
        format: 'number'
    },
    st_population: {
        keys: ['st', 'scheduled tribe', 'scheduled tribes', 'tribal', 'adivasi', 'st population'],
        display: 'ST Population',
        field: 'st_population',
        format: 'number'
    },
    total_workers: {
        keys: ['workers', 'working population', 'employed', 'workforce', 'labor force'],
        display: 'Total Workers',
        field: 'total_workers',
        format: 'number'
    },
    cultivators: {
        keys: ['cultivators', 'farmers', 'farming population', 'agricultural cultivators'],
        display: 'Cultivators',
        field: 'cultivators',
        format: 'number'
    },
    agricultural_labourers: {
        keys: ['agricultural labourers', 'farm workers', 'agri workers', 'agricultural laborers', 'farm laborers'],
        display: 'Agricultural Labourers',
        field: 'agricultural_labourers',
        format: 'number'
    },
    non_workers: {
        keys: ['non workers', 'non-workers', 'not working', 'unemployed', 'non working population'],
        display: 'Non-Workers',
        field: 'non_workers',
        format: 'number'
    },
    literates: {
        keys: ['literates', 'literate population', 'literate people', 'educated population'],
        display: 'Literate Population',
        field: 'literates',
        format: 'number'
    },
    population_0_6: {
        keys: ['children', 'child population', '0-6', 'kids', 'under 6', 'infant'],
        display: 'Child Population (0-6 years)',
        field: 'population_0_6',
        format: 'number'
    }
};

// Intent patterns with confidence weights
const INTENT_PATTERNS = {
    comparison: {
        patterns: ['compare', 'comparison', 'vs', 'versus', 'difference between', 'and', 'or'],
        weight: 0.9
    },
    superlative_high: {
        patterns: ['highest', 'maximum', 'most', 'top', 'best', 'largest', 'biggest', 'greatest', 'leading'],
        weight: 0.95
    },
    superlative_low: {
        patterns: ['lowest', 'minimum', 'least', 'bottom', 'worst', 'smallest', 'poorest'],
        weight: 0.95
    },
    listing: {
        patterns: ['list', 'all districts', 'show all', 'every district', 'all areas', 'rank'],
        weight: 0.85
    },
    rural_urban: {
        patterns: ['rural vs urban', 'urban vs rural', 'rural and urban', 'city vs village'],
        weight: 0.9
    },
    growth: {
        patterns: ['growth', 'increase', 'change', 'trend'],
        weight: 0.7
    },
    query: {
        patterns: ['what', 'how', 'tell', 'show', 'give', 'get', 'find', 'which', 'is', 'are', 'does'],
        weight: 0.5
    }
};

// =============================================
// PARSING FUNCTIONS
// =============================================

/**
 * Normalize text for matching
 */
function normalize(text) {
    return text.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
}

/**
 * Find district name in query using aliases
 */
export function extractPlaces(query) {
    const normalizedQuery = normalize(query);
    const found = [];

    // Check each district and its aliases
    for (const [canonical, aliases] of Object.entries(DISTRICT_ALIASES)) {
        for (const alias of aliases) {
            if (normalizedQuery.includes(alias)) {
                found.push(canonical.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
                break;
            }
        }
    }

    // Also check direct district names
    for (const district of ALL_DISTRICTS) {
        if (normalizedQuery.includes(district) && !found.some(f => f.toLowerCase() === district)) {
            found.push(district.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        }
    }

    return [...new Set(found)];
}

/**
 * Extract area type from query
 */
export function extractAreaType(query) {
    const normalized = normalize(query);

    if (normalized.includes('rural') && !normalized.includes('urban')) return 'Rural';
    if (normalized.includes('urban') && !normalized.includes('rural')) return 'Urban';
    if (normalized.includes('total') || normalized.includes('overall') || normalized.includes('combined')) return 'Total';

    return null;
}

/**
 * Extract metrics from query
 */
export function extractMetrics(query) {
    const normalized = normalize(query);
    const found = [];

    for (const [metricKey, info] of Object.entries(METRICS)) {
        for (const keyword of info.keys) {
            if (normalized.includes(keyword)) {
                found.push(metricKey);
                break;
            }
        }
    }

    return [...new Set(found)];
}

/**
 * Detect query intent with confidence
 */
export function detectIntent(query) {
    const normalized = normalize(query);
    let bestIntent = { type: 'query', confidence: 0.5, modifier: null };

    for (const [intentType, info] of Object.entries(INTENT_PATTERNS)) {
        for (const pattern of info.patterns) {
            if (normalized.includes(pattern)) {
                if (info.weight > bestIntent.confidence) {
                    bestIntent = {
                        type: intentType === 'superlative_high' || intentType === 'superlative_low' ? 'query' : intentType,
                        confidence: info.weight,
                        modifier: intentType === 'superlative_high' ? 'highest' :
                            intentType === 'superlative_low' ? 'lowest' : null
                    };
                }
            }
        }
    }

    return bestIntent;
}

/**
 * Extract year from query
 */
export function extractYear(query) {
    const yearMatch = query.match(/\b(19[9][0-9]|20[0-2][0-9])\b/);
    return yearMatch ? parseInt(yearMatch[0]) : 2011;
}

/**
 * Parse the complete query
 */
export function parseQuery(query) {
    return {
        original: query,
        places: extractPlaces(query),
        areaType: extractAreaType(query),
        metrics: extractMetrics(query),
        year: extractYear(query),
        intent: detectIntent(query)
    };
}

// =============================================
// RESPONSE GENERATION
// =============================================

/**
 * Format number in Indian style
 */
function formatIndianNumber(num) {
    if (num === undefined || num === null) return 'N/A';

    const numStr = num.toString();
    const lastThree = numStr.slice(-3);
    const otherNumbers = numStr.slice(0, -3);

    if (otherNumbers !== '') {
        return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    }
    return lastThree;
}

/**
 * Format a metric value based on its type
 */
function formatValue(value, metricKey) {
    if (value === undefined || value === null) return 'N/A';

    const metric = METRICS[metricKey];
    if (!metric) return formatIndianNumber(value);

    switch (metric.format) {
        case 'percentage':
            return `${value}%`;
        case 'ratio':
            return `${value} ${metric.description || ''}`;
        default:
            return formatIndianNumber(value);
    }
}

/**
 * Get state average for comparison
 */
function getStateAverage(censusData, metricKey, areaType = 'Total') {
    const stateData = censusData.find(d => d.level === 'STATE' && d.tru === areaType);
    return stateData ? stateData[metricKey] : null;
}

/**
 * Generate comparison text
 */
function getComparisonText(value, stateAvg, metricKey) {
    if (!stateAvg || value === stateAvg) return '';

    const diff = ((value - stateAvg) / stateAvg * 100).toFixed(1);
    const direction = value > stateAvg ? 'above' : 'below';
    return ` *(${Math.abs(diff)}% ${direction} state average)*`;
}

/**
 * Generate smart response for a single district/state
 */
function generateDetailedResponse(data, metrics, allData) {
    const areaLabel = data.tru !== 'Total' ? ` (${data.tru})` : '';
    const levelEmoji = data.level === 'STATE' ? '🏛️' : '📍';

    let response = `## ${levelEmoji} ${data.name}${areaLabel}\n`;
    response += `*Karnataka Census 2011*\n\n`;

    // If no specific metrics, show comprehensive overview
    if (metrics.length === 0) {
        response += `### 👥 Population Overview\n`;
        response += `| Metric | Value |\n|--------|-------|\n`;
        response += `| **Total Population** | ${formatIndianNumber(data.population)} |\n`;
        response += `| Male | ${formatIndianNumber(data.male_population)} (${(data.male_population / data.population * 100).toFixed(1)}%) |\n`;
        response += `| Female | ${formatIndianNumber(data.female_population)} (${(data.female_population / data.population * 100).toFixed(1)}%) |\n`;
        response += `| Households | ${formatIndianNumber(data.households)} |\n`;
        response += `| Children (0-6 yrs) | ${formatIndianNumber(data.population_0_6)} |\n\n`;

        response += `### 📚 Literacy & Education\n`;
        const stateAvgLit = getStateAverage(allData, 'literacy_rate', data.tru);
        response += `- **Literacy Rate**: ${data.literacy_rate}%`;
        response += getComparisonText(data.literacy_rate, stateAvgLit, 'literacy_rate') + '\n';
        response += `- Literates: ${formatIndianNumber(data.literates)}\n\n`;

        response += `### ⚖️ Gender Statistics\n`;
        const stateAvgSR = getStateAverage(allData, 'sex_ratio', data.tru);
        response += `- **Sex Ratio**: ${data.sex_ratio} females per 1000 males`;
        response += getComparisonText(data.sex_ratio, stateAvgSR, 'sex_ratio') + '\n\n';

        response += `### 👨‍👩‍👧‍👦 Social Groups\n`;
        response += `- SC Population: ${formatIndianNumber(data.sc_population)} (${(data.sc_population / data.population * 100).toFixed(1)}%)\n`;
        response += `- ST Population: ${formatIndianNumber(data.st_population)} (${(data.st_population / data.population * 100).toFixed(1)}%)\n\n`;

        response += `### 💼 Workforce\n`;
        const workParticipation = (data.total_workers / data.population * 100).toFixed(1);
        response += `- Total Workers: ${formatIndianNumber(data.total_workers)} (${workParticipation}% work participation)\n`;
        response += `- Cultivators: ${formatIndianNumber(data.cultivators)}\n`;
        response += `- Agricultural Labourers: ${formatIndianNumber(data.agricultural_labourers)}\n`;
    } else {
        // Show specific metrics requested
        response += `| Metric | Value |\n|--------|-------|\n`;
        for (const metricKey of metrics) {
            const metric = METRICS[metricKey];
            if (metric && data[metric.field] !== undefined) {
                response += `| ${metric.display} | ${formatValue(data[metric.field], metricKey)} |\n`;
            }
        }
    }

    return response;
}

/**
 * Generate comparison response for multiple districts
 */
function generateComparisonResponse(items, metrics, allData) {
    const metric = metrics[0] || 'population';
    const metricInfo = METRICS[metric] || METRICS.population;

    let response = `## 📊 District Comparison\n\n`;
    response += `| District | ${metricInfo.display} `;

    if (metrics.length === 0) {
        response += `| Population | Literacy | Sex Ratio |\n`;
        response += `|----------|----------|----------|----------|\n`;

        for (const item of items) {
            response += `| **${item.name}** `;
            response += `| ${formatIndianNumber(item.population)} `;
            response += `| ${item.literacy_rate}% `;
            response += `| ${item.sex_ratio} |\n`;
        }
    } else {
        response += `|\n|----------|----------|\n`;
        for (const item of items) {
            response += `| **${item.name}** | ${formatValue(item[metricInfo.field], metric)} |\n`;
        }
    }

    // Add insight
    if (items.length === 2) {
        const diff = Math.abs(items[0][metricInfo.field] - items[1][metricInfo.field]);
        const higher = items[0][metricInfo.field] > items[1][metricInfo.field] ? items[0].name : items[1].name;
        response += `\n> 💡 **${higher}** has higher ${metricInfo.display.toLowerCase()} by ${formatValue(diff, metric)}`;
    }

    return response;
}

/**
 * Generate superlative response (highest/lowest)
 */
function generateSuperlativeResponse(items, metrics, modifier, allData) {
    const metric = metrics[0] || 'population';
    const metricInfo = METRICS[metric] || METRICS.population;

    // Filter to only district-level Total data
    const districtData = items.filter(d => d.level === 'DISTRICT' && d.tru === 'Total');

    if (districtData.length === 0) {
        return "I couldn't find district-level data for this query.";
    }

    // Sort based on modifier
    const sorted = [...districtData].sort((a, b) => {
        return modifier === 'highest'
            ? (b[metricInfo.field] || 0) - (a[metricInfo.field] || 0)
            : (a[metricInfo.field] || 0) - (b[metricInfo.field] || 0);
    });

    const top = sorted[0];
    const emoji = modifier === 'highest' ? '🏆' : '📉';

    let response = `## ${emoji} ${modifier === 'highest' ? 'Highest' : 'Lowest'} ${metricInfo.display}\n\n`;
    response += `**${top.name}** has the ${modifier} ${metricInfo.display.toLowerCase()} in Karnataka with **${formatValue(top[metricInfo.field], metric)}**.\n\n`;

    // Show top/bottom 5
    response += `### ${modifier === 'highest' ? 'Top' : 'Bottom'} 5 Districts\n\n`;
    response += `| Rank | District | ${metricInfo.display} |\n`;
    response += `|------|----------|----------|\n`;

    sorted.slice(0, 5).forEach((item, idx) => {
        response += `| ${idx + 1} | ${item.name} | ${formatValue(item[metricInfo.field], metric)} |\n`;
    });

    return response;
}

/**
 * Generate list response
 */
function generateListResponse(items, metrics, allData) {
    const metric = metrics[0] || 'population';
    const metricInfo = METRICS[metric] || METRICS.population;

    const districtData = items.filter(d => d.level === 'DISTRICT' && d.tru === 'Total');
    const sorted = [...districtData].sort((a, b) => (b[metricInfo.field] || 0) - (a[metricInfo.field] || 0));

    let response = `## 📋 Karnataka Districts by ${metricInfo.display}\n`;
    response += `*Census 2011 - Ranked from highest to lowest*\n\n`;

    response += `| Rank | District | ${metricInfo.display} |\n`;
    response += `|------|----------|----------|\n`;

    sorted.forEach((item, idx) => {
        response += `| ${idx + 1} | ${item.name} | ${formatValue(item[metricInfo.field], metric)} |\n`;
    });

    // Add summary stats
    const values = sorted.map(d => d[metricInfo.field] || 0);
    const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2);
    response += `\n> **Average**: ${formatValue(parseFloat(avg), metric)} | **Highest**: ${sorted[0].name} | **Lowest**: ${sorted[sorted.length - 1].name}`;

    return response;
}

/**
 * Generate rural vs urban comparison
 */
function generateRuralUrbanResponse(data, metrics, allData) {
    const name = data[0]?.name || 'District';
    const rural = data.find(d => d.tru === 'Rural');
    const urban = data.find(d => d.tru === 'Urban');
    const total = data.find(d => d.tru === 'Total');

    if (!rural || !urban) {
        return "I couldn't find both rural and urban data for this area.";
    }

    let response = `## 🏘️ Rural vs Urban: ${name}\n\n`;
    response += `| Metric | Rural | Urban | Total |\n`;
    response += `|--------|-------|-------|-------|\n`;
    response += `| Population | ${formatIndianNumber(rural.population)} | ${formatIndianNumber(urban.population)} | ${formatIndianNumber(total?.population)} |\n`;
    response += `| Literacy Rate | ${rural.literacy_rate}% | ${urban.literacy_rate}% | ${total?.literacy_rate}% |\n`;
    response += `| Sex Ratio | ${rural.sex_ratio} | ${urban.sex_ratio} | ${total?.sex_ratio} |\n`;
    response += `| Households | ${formatIndianNumber(rural.households)} | ${formatIndianNumber(urban.households)} | ${formatIndianNumber(total?.households)} |\n`;

    // Add insights
    const urbanization = (urban.population / (rural.population + urban.population) * 100).toFixed(1);
    response += `\n> 💡 **Insights**: ${urbanization}% urbanization. Urban areas have ${urban.literacy_rate > rural.literacy_rate ? 'higher' : 'lower'} literacy (${urban.literacy_rate}% vs ${rural.literacy_rate}%).`;

    return response;
}

/**
 * Main response generator
 */
export function generateTemplateResponse(parsedQuery, results, allData = null) {
    if (!results || results.length === 0) {
        return `## ❓ No Data Found

I couldn't find census data matching your query. 

**Try asking about:**
- A specific district: "Population of Bangalore" or "Literacy in Mysore"
- Comparisons: "Compare Dharwad and Belgaum"
- Rankings: "Which district has highest literacy?"
- State data: "Karnataka total population"

*Available districts: Bangalore, Mysore, Belgaum, Dharwad, Mangalore, Hubli, Shimoga, Tumkur, and more.*`;
    }

    const { places, metrics, intent, areaType } = parsedQuery;
    const data = allData || results;

    // Filter by area type if specified
    let filteredResults = results;
    if (areaType && !['rural_urban', 'comparison'].includes(intent.type)) {
        const areaFiltered = results.filter(r => r.tru === areaType);
        if (areaFiltered.length > 0) filteredResults = areaFiltered;
    } else if (!areaType && intent.type !== 'rural_urban') {
        // Default to Total
        const totalFiltered = results.filter(r => r.tru === 'Total');
        if (totalFiltered.length > 0) filteredResults = totalFiltered;
    }

    // Handle different intents
    if (intent.type === 'rural_urban' || (parsedQuery.original.toLowerCase().includes('rural') && parsedQuery.original.toLowerCase().includes('urban'))) {
        return generateRuralUrbanResponse(results, metrics, data);
    }

    if (intent.modifier === 'highest' || intent.modifier === 'lowest') {
        return generateSuperlativeResponse(data, metrics, intent.modifier, data);
    }

    if (intent.type === 'comparison' && filteredResults.length >= 2) {
        return generateComparisonResponse(filteredResults.slice(0, 2), metrics, data);
    }

    if (intent.type === 'listing') {
        return generateListResponse(data, metrics, data);
    }

    // Default: single district/state response
    return generateDetailedResponse(filteredResults[0], metrics, data);
}
