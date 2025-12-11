/**
 * Enhanced NLP Module for Karnataka Census Chatbot
 * Provides intelligent query understanding and bilingual response generation
 */

// =============================================
// KNOWLEDGE BASE
// =============================================

// District synonyms and alternate names (includes Kannada)
const DISTRICT_ALIASES = {
    'bangalore': ['bangalore', 'bengaluru', 'blr', 'blore', 'bangalore urban', 'ಬೆಂಗಳೂರು'],
    'bangalore rural': ['bangalore rural', 'bengaluru rural', 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ'],
    'mysore': ['mysore', 'mysuru', 'ಮೈಸೂರು'],
    'belgaum': ['belgaum', 'belagavi', 'ಬೆಳಗಾವಿ'],
    'gulbarga': ['gulbarga', 'kalaburagi', 'ಕಲಬುರಗಿ', 'ಗುಲ್ಬರ್ಗಾ'],
    'bijapur': ['bijapur', 'vijayapura', 'ವಿಜಯಪುರ'],
    'bellary': ['bellary', 'ballari', 'ಬಳ್ಳಾರಿ'],
    'shimoga': ['shimoga', 'shivamogga', 'ಶಿವಮೊಗ್ಗ'],
    'tumkur': ['tumkur', 'tumakuru', 'ತುಮಕೂರು'],
    'dharwad': ['dharwad', 'dharwar', 'hubli-dharwad', 'hubli dharwad', 'ಧಾರವಾಡ'],
    'dakshina kannada': ['dakshina kannada', 'mangalore', 'mangaluru', 'south kanara', 'dk', 'ದಕ್ಷಿಣ ಕನ್ನಡ', 'ಮಂಗಳೂರು'],
    'uttara kannada': ['uttara kannada', 'karwar', 'north kanara', 'uk', 'ಉತ್ತರ ಕನ್ನಡ'],
    'chikmagalur': ['chikmagalur', 'chikkamagaluru', 'ಚಿಕ್ಕಮಗಳೂರು'],
    'chamarajanagar': ['chamarajanagar', 'chamrajnagar', 'chamarajanagara', 'ಚಾಮರಾಜನಗರ'],
    'ramanagara': ['ramanagara', 'ramanagar', 'ರಾಮನಗರ'],
    'chikkaballapur': ['chikkaballapur', 'chikballapur', 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ'],
    'yadgir': ['yadgir', 'yadagir', 'ಯಾದಗಿರಿ'],
    'karnataka': ['karnataka', 'state', 'overall', 'whole state', 'entire state', 'ಕರ್ನಾಟಕ', 'ರಾಜ್ಯ']
};

const ALL_DISTRICTS = [
    'karnataka', 'belgaum', 'bagalkot', 'bijapur', 'bidar', 'raichur', 'koppal',
    'gadag', 'dharwad', 'uttara kannada', 'haveri', 'bellary', 'chitradurga',
    'davanagere', 'shimoga', 'udupi', 'chikmagalur', 'tumkur', 'bangalore',
    'bangalore rural', 'kolar', 'chikkaballapur', 'ramanagara', 'mandya',
    'mysore', 'hassan', 'dakshina kannada', 'kodagu', 'chamarajanagar',
    'gulbarga', 'yadgir'
];

// Bilingual metric labels
const METRICS = {
    population: {
        keys: ['population', 'people', 'inhabitants', 'total population', 'ಜನಸಂಖ್ಯೆ'],
        en: 'Total Population', kn: 'ಒಟ್ಟು ಜನಸಂಖ್ಯೆ',
        field: 'population', format: 'number'
    },
    male_population: {
        keys: ['male population', 'men', 'males', 'ಪುರುಷ'],
        en: 'Male Population', kn: 'ಪುರುಷ ಜನಸಂಖ್ಯೆ',
        field: 'male_population', format: 'number'
    },
    female_population: {
        keys: ['female population', 'women', 'females', 'ಮಹಿಳೆ'],
        en: 'Female Population', kn: 'ಮಹಿಳಾ ಜನಸಂಖ್ಯೆ',
        field: 'female_population', format: 'number'
    },
    literacy_rate: {
        keys: ['literacy rate', 'literacy', 'literate', 'ಸಾಕ್ಷರತೆ'],
        en: 'Literacy Rate', kn: 'ಸಾಕ್ಷರತಾ ದರ',
        field: 'literacy_rate', format: 'percentage'
    },
    sex_ratio: {
        keys: ['sex ratio', 'gender ratio', 'ಲಿಂಗಾನುಪಾತ'],
        en: 'Sex Ratio', kn: 'ಲಿಂಗಾನುಪಾತ',
        field: 'sex_ratio', format: 'ratio',
        descEn: 'females per 1000 males', descKn: 'ಪ್ರತಿ 1000 ಪುರುಷರಿಗೆ ಮಹಿಳೆಯರು'
    },
    households: {
        keys: ['households', 'homes', 'houses', 'ಮನೆಗಳು'],
        en: 'Households', kn: 'ಮನೆಗಳು',
        field: 'households', format: 'number'
    },
    sc_population: {
        keys: ['sc', 'scheduled caste', 'dalit', 'ಪರಿಶಿಷ್ಟ ಜಾತಿ'],
        en: 'SC Population', kn: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ ಜನಸಂಖ್ಯೆ',
        field: 'sc_population', format: 'number'
    },
    st_population: {
        keys: ['st', 'scheduled tribe', 'tribal', 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ'],
        en: 'ST Population', kn: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಜನಸಂಖ್ಯೆ',
        field: 'st_population', format: 'number'
    },
    total_workers: {
        keys: ['workers', 'working population', 'ಕಾರ್ಮಿಕರು'],
        en: 'Total Workers', kn: 'ಒಟ್ಟು ಕಾರ್ಮಿಕರು',
        field: 'total_workers', format: 'number'
    },
    cultivators: {
        keys: ['cultivators', 'farmers', 'ರೈತರು'],
        en: 'Cultivators', kn: 'ರೈತರು',
        field: 'cultivators', format: 'number'
    },
    agricultural_labourers: {
        keys: ['agricultural labourers', 'farm workers', 'ಕೃಷಿ ಕಾರ್ಮಿಕರು'],
        en: 'Agricultural Labourers', kn: 'ಕೃಷಿ ಕಾರ್ಮಿಕರು',
        field: 'agricultural_labourers', format: 'number'
    },
    literates: {
        keys: ['literates', 'literate population', 'ಸಾಕ್ಷರರು'],
        en: 'Literate Population', kn: 'ಸಾಕ್ಷರರು',
        field: 'literates', format: 'number'
    },
    population_0_6: {
        keys: ['children', 'child population', '0-6', 'ಮಕ್ಕಳು'],
        en: 'Child Population (0-6 years)', kn: 'ಮಕ್ಕಳ ಜನಸಂಖ್ಯೆ (0-6 ವರ್ಷ)',
        field: 'population_0_6', format: 'number'
    }
};

// Bilingual labels
const LABELS = {
    censusYear: { en: 'Karnataka Census 2011', kn: 'ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011' },
    district: { en: 'District', kn: 'ಜಿಲ್ಲೆ' },
    state: { en: 'State', kn: 'ರಾಜ್ಯ' },
    rural: { en: 'Rural', kn: 'ಗ್ರಾಮೀಣ' },
    urban: { en: 'Urban', kn: 'ನಗರ' },
    total: { en: 'Total', kn: 'ಒಟ್ಟು' },
    metric: { en: 'Metric', kn: 'ಮಾಪನ' },
    value: { en: 'Value', kn: 'ಮೌಲ್ಯ' },
    rank: { en: 'Rank', kn: 'ಶ್ರೇಣಿ' },
    highest: { en: 'Highest', kn: 'ಅತ್ಯಧಿಕ' },
    lowest: { en: 'Lowest', kn: 'ಕನಿಷ್ಠ' },
    top5: { en: 'Top 5 Districts', kn: 'ಅಗ್ರ 5 ಜಿಲ್ಲೆಗಳು' },
    bottom5: { en: 'Bottom 5 Districts', kn: 'ಕೊನೆಯ 5 ಜಿಲ್ಲೆಗಳು' },
    comparison: { en: 'District Comparison', kn: 'ಜಿಲ್ಲೆ ಹೋಲಿಕೆ' },
    ruralUrban: { en: 'Rural vs Urban', kn: 'ಗ್ರಾಮೀಣ vs ನಗರ' },
    popOverview: { en: 'Population Overview', kn: 'ಜನಸಂಖ್ಯೆ ಅವಲೋಕನ' },
    literacy: { en: 'Literacy & Education', kn: 'ಸಾಕ್ಷರತೆ ಮತ್ತು ಶಿಕ್ಷಣ' },
    gender: { en: 'Gender Statistics', kn: 'ಲಿಂಗ ಅಂಕಿಅಂಶಗಳು' },
    social: { en: 'Social Groups', kn: 'ಸಾಮಾಜಿಕ ಗುಂಪುಗಳು' },
    workforce: { en: 'Workforce', kn: 'ಕಾರ್ಯಪಡೆ' },
    insight: { en: 'Insight', kn: 'ಒಳನೋಟ' },
    above: { en: 'above state average', kn: 'ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ಮೇಲೆ' },
    below: { en: 'below state average', kn: 'ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ಕೆಳಗೆ' },
    average: { en: 'Average', kn: 'ಸರಾಸರಿ' },
    urbanization: { en: 'urbanization', kn: 'ನಗರೀಕರಣ' },
    higherLit: { en: 'higher literacy', kn: 'ಹೆಚ್ಚಿನ ಸಾಕ್ಷರತೆ' },
    lowerLit: { en: 'lower literacy', kn: 'ಕಡಿಮೆ ಸಾಕ್ಷರತೆ' },
    notFound: {
        en: `## ❓ No Data Found\n\nI couldn't find census data matching your query.\n\n**Try asking about:**\n- A specific district: "Population of Bangalore"\n- Comparisons: "Compare Dharwad and Belgaum"\n- Rankings: "Which district has highest literacy?"`,
        kn: `## ❓ ಡೇಟಾ ಕಂಡುಬಂದಿಲ್ಲ\n\nನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಜನಗಣತಿ ಡೇಟಾ ಸಿಗಲಿಲ್ಲ.\n\n**ಕೇಳಲು ಪ್ರಯತ್ನಿಸಿ:**\n- ನಿರ್ದಿಷ್ಟ ಜಿಲ್ಲೆ: "ಬೆಂಗಳೂರಿನ ಜನಸಂಖ್ಯೆ"\n- ಹೋಲಿಕೆ: "ಧಾರವಾಡ ಮತ್ತು ಬೆಳಗಾವಿ ಹೋಲಿಸಿ"\n- ರ್ಯಾಂಕಿಂಗ್: "ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಸಾಕ್ಷರತೆ?"`
    }
};

const INTENT_PATTERNS = {
    comparison: { patterns: ['compare', 'comparison', 'vs', 'versus', 'ಹೋಲಿಸಿ', 'ಹೋಲಿಕೆ'], weight: 0.9 },
    superlative_high: { patterns: ['highest', 'maximum', 'most', 'top', 'ಅತ್ಯಧಿಕ', 'ಅತಿ ಹೆಚ್ಚು'], weight: 0.95 },
    superlative_low: { patterns: ['lowest', 'minimum', 'least', 'ಕನಿಷ್ಠ', 'ಅತಿ ಕಡಿಮೆ'], weight: 0.95 },
    listing: { patterns: ['list', 'all districts', 'show all', 'rank', 'ಪಟ್ಟಿ', 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು'], weight: 0.85 },
    rural_urban: { patterns: ['rural vs urban', 'urban vs rural', 'ಗ್ರಾಮೀಣ ಮತ್ತು ನಗರ'], weight: 0.9 },
    query: { patterns: ['what', 'how', 'tell', 'show', 'ಏನು', 'ಎಷ್ಟು', 'ತೋರಿಸಿ'], weight: 0.5 }
};

// =============================================
// PARSING FUNCTIONS
// =============================================

function normalize(text) {
    return text.toLowerCase().trim();
}

export function extractPlaces(query) {
    const normalizedQuery = normalize(query);
    const found = [];

    for (const [canonical, aliases] of Object.entries(DISTRICT_ALIASES)) {
        for (const alias of aliases) {
            if (normalizedQuery.includes(alias.toLowerCase())) {
                found.push(canonical.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
                break;
            }
        }
    }

    for (const district of ALL_DISTRICTS) {
        if (normalizedQuery.includes(district) && !found.some(f => f.toLowerCase() === district)) {
            found.push(district.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        }
    }

    return [...new Set(found)];
}

export function extractAreaType(query) {
    const normalized = normalize(query);
    if (normalized.includes('rural') || normalized.includes('ಗ್ರಾಮೀಣ')) return 'Rural';
    if (normalized.includes('urban') || normalized.includes('ನಗರ')) return 'Urban';
    if (normalized.includes('total') || normalized.includes('ಒಟ್ಟು')) return 'Total';
    return null;
}

export function extractMetrics(query) {
    const normalized = normalize(query);
    const found = [];
    for (const [metricKey, info] of Object.entries(METRICS)) {
        for (const keyword of info.keys) {
            if (normalized.includes(keyword.toLowerCase())) {
                found.push(metricKey);
                break;
            }
        }
    }
    return [...new Set(found)];
}

export function detectIntent(query) {
    const normalized = normalize(query);
    let bestIntent = { type: 'query', confidence: 0.5, modifier: null };

    for (const [intentType, info] of Object.entries(INTENT_PATTERNS)) {
        for (const pattern of info.patterns) {
            if (normalized.includes(pattern.toLowerCase())) {
                if (info.weight > bestIntent.confidence) {
                    bestIntent = {
                        type: intentType === 'superlative_high' || intentType === 'superlative_low' ? 'query' : intentType,
                        confidence: info.weight,
                        modifier: intentType === 'superlative_high' ? 'highest' : intentType === 'superlative_low' ? 'lowest' : null
                    };
                }
            }
        }
    }
    return bestIntent;
}

export function extractYear(query) {
    const yearMatch = query.match(/\b(19[9][0-9]|20[0-2][0-9])\b/);
    return yearMatch ? parseInt(yearMatch[0]) : 2011;
}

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
// RESPONSE GENERATION (Bilingual)
// =============================================

function L(key, lang) {
    return LABELS[key]?.[lang] || LABELS[key]?.en || key;
}

function M(metricKey, lang) {
    return METRICS[metricKey]?.[lang] || METRICS[metricKey]?.en || metricKey;
}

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

function formatValue(value, metricKey, lang) {
    if (value === undefined || value === null) return 'N/A';
    const metric = METRICS[metricKey];
    if (!metric) return formatIndianNumber(value);

    switch (metric.format) {
        case 'percentage': return `${value}%`;
        case 'ratio': return `${value} ${lang === 'kn' ? metric.descKn || '' : metric.descEn || ''}`;
        default: return formatIndianNumber(value);
    }
}

function getStateAverage(censusData, metricKey, areaType = 'Total') {
    const stateData = censusData.find(d => d.level === 'STATE' && d.tru === areaType);
    return stateData ? stateData[metricKey] : null;
}

function getComparisonText(value, stateAvg, lang) {
    if (!stateAvg || value === stateAvg) return '';
    const diff = ((value - stateAvg) / stateAvg * 100).toFixed(1);
    const direction = value > stateAvg ? L('above', lang) : L('below', lang);
    return ` *(${Math.abs(diff)}% ${direction})*`;
}

function generateDetailedResponse(data, metrics, allData, lang) {
    const areaLabel = data.tru !== 'Total' ? ` (${L(data.tru.toLowerCase(), lang)})` : '';
    const levelEmoji = data.level === 'STATE' ? '🏛️' : '📍';
    const levelLabel = data.level === 'STATE' ? L('state', lang) : L('district', lang);

    let r = `## ${levelEmoji} ${data.name}${areaLabel}\n`;
    r += `*${L('censusYear', lang)}*\n\n`;

    if (metrics.length === 0) {
        r += `### 👥 ${L('popOverview', lang)}\n`;
        r += `| ${L('metric', lang)} | ${L('value', lang)} |\n|--------|-------|\n`;
        r += `| **${M('population', lang)}** | ${formatIndianNumber(data.population)} |\n`;
        r += `| ${M('male_population', lang)} | ${formatIndianNumber(data.male_population)} (${(data.male_population / data.population * 100).toFixed(1)}%) |\n`;
        r += `| ${M('female_population', lang)} | ${formatIndianNumber(data.female_population)} (${(data.female_population / data.population * 100).toFixed(1)}%) |\n`;
        r += `| ${M('households', lang)} | ${formatIndianNumber(data.households)} |\n\n`;

        r += `### 📚 ${L('literacy', lang)}\n`;
        const stateAvgLit = getStateAverage(allData, 'literacy_rate', data.tru);
        r += `- **${M('literacy_rate', lang)}**: ${data.literacy_rate}%${getComparisonText(data.literacy_rate, stateAvgLit, lang)}\n\n`;

        r += `### ⚖️ ${L('gender', lang)}\n`;
        const stateAvgSR = getStateAverage(allData, 'sex_ratio', data.tru);
        r += `- **${M('sex_ratio', lang)}**: ${formatValue(data.sex_ratio, 'sex_ratio', lang)}${getComparisonText(data.sex_ratio, stateAvgSR, lang)}\n\n`;

        r += `### 👨‍👩‍👧‍👦 ${L('social', lang)}\n`;
        r += `- ${M('sc_population', lang)}: ${formatIndianNumber(data.sc_population)} (${(data.sc_population / data.population * 100).toFixed(1)}%)\n`;
        r += `- ${M('st_population', lang)}: ${formatIndianNumber(data.st_population)} (${(data.st_population / data.population * 100).toFixed(1)}%)\n\n`;

        r += `### 💼 ${L('workforce', lang)}\n`;
        r += `- ${M('total_workers', lang)}: ${formatIndianNumber(data.total_workers)} (${(data.total_workers / data.population * 100).toFixed(1)}%)\n`;
    } else {
        r += `| ${L('metric', lang)} | ${L('value', lang)} |\n|--------|-------|\n`;
        for (const metricKey of metrics) {
            const metric = METRICS[metricKey];
            if (metric && data[metric.field] !== undefined) {
                r += `| ${M(metricKey, lang)} | ${formatValue(data[metric.field], metricKey, lang)} |\n`;
            }
        }
    }
    return r;
}

function generateComparisonResponse(items, metrics, allData, lang) {
    const metric = metrics[0] || 'population';
    let r = `## 📊 ${L('comparison', lang)}\n\n`;
    r += `| ${L('district', lang)} | ${M('population', lang)} | ${M('literacy_rate', lang)} | ${M('sex_ratio', lang)} |\n`;
    r += `|----------|----------|----------|----------|\n`;

    for (const item of items) {
        r += `| **${item.name}** | ${formatIndianNumber(item.population)} | ${item.literacy_rate}% | ${item.sex_ratio} |\n`;
    }

    if (items.length === 2) {
        const higher = items[0].population > items[1].population ? items[0].name : items[1].name;
        r += `\n> 💡 **${higher}** ${lang === 'kn' ? 'ಹೆಚ್ಚಿನ ಜನಸಂಖ್ಯೆ ಹೊಂದಿದೆ' : 'has higher population'}`;
    }
    return r;
}

function generateSuperlativeResponse(items, metrics, modifier, allData, lang) {
    const metric = metrics[0] || 'population';
    const metricInfo = METRICS[metric];
    const districtData = items.filter(d => d.level === 'DISTRICT' && d.tru === 'Total');

    if (districtData.length === 0) {
        return lang === 'kn' ? "ಈ ಪ್ರಶ್ನೆಗೆ ಜಿಲ್ಲಾ-ಮಟ್ಟದ ಡೇಟಾ ಸಿಗಲಿಲ್ಲ." : "I couldn't find district-level data for this query.";
    }

    const sorted = [...districtData].sort((a, b) =>
        modifier === 'highest' ? (b[metricInfo.field] || 0) - (a[metricInfo.field] || 0) : (a[metricInfo.field] || 0) - (b[metricInfo.field] || 0)
    );

    const top = sorted[0];
    const emoji = modifier === 'highest' ? '🏆' : '📉';
    const modLabel = L(modifier, lang);

    let r = `## ${emoji} ${modLabel} ${M(metric, lang)}\n\n`;
    r += `**${top.name}** ${lang === 'kn' ? 'ಕರ್ನಾಟಕದಲ್ಲಿ' : 'in Karnataka has the'} ${modLabel.toLowerCase()} ${M(metric, lang).toLowerCase()} ${lang === 'kn' ? 'ಹೊಂದಿದೆ' : 'with'} **${formatValue(top[metricInfo.field], metric, lang)}**\n\n`;

    r += `### ${modifier === 'highest' ? L('top5', lang) : L('bottom5', lang)}\n\n`;
    r += `| ${L('rank', lang)} | ${L('district', lang)} | ${M(metric, lang)} |\n|------|----------|----------|\n`;

    sorted.slice(0, 5).forEach((item, idx) => {
        r += `| ${idx + 1} | ${item.name} | ${formatValue(item[metricInfo.field], metric, lang)} |\n`;
    });

    return r;
}

function generateRuralUrbanResponse(data, metrics, allData, lang) {
    const name = data[0]?.name || 'District';
    const rural = data.find(d => d.tru === 'Rural');
    const urban = data.find(d => d.tru === 'Urban');
    const total = data.find(d => d.tru === 'Total');

    if (!rural || !urban) {
        return lang === 'kn' ? "ಈ ಪ್ರದೇಶಕ್ಕೆ ಗ್ರಾಮೀಣ ಮತ್ತು ನಗರ ಎರಡೂ ಡೇಟಾ ಸಿಗಲಿಲ್ಲ." : "I couldn't find both rural and urban data for this area.";
    }

    let r = `## 🏘️ ${L('ruralUrban', lang)}: ${name}\n\n`;
    r += `| ${L('metric', lang)} | ${L('rural', lang)} | ${L('urban', lang)} | ${L('total', lang)} |\n`;
    r += `|--------|-------|-------|-------|\n`;
    r += `| ${M('population', lang)} | ${formatIndianNumber(rural.population)} | ${formatIndianNumber(urban.population)} | ${formatIndianNumber(total?.population)} |\n`;
    r += `| ${M('literacy_rate', lang)} | ${rural.literacy_rate}% | ${urban.literacy_rate}% | ${total?.literacy_rate}% |\n`;
    r += `| ${M('sex_ratio', lang)} | ${rural.sex_ratio} | ${urban.sex_ratio} | ${total?.sex_ratio} |\n`;

    const urbanization = (urban.population / (rural.population + urban.population) * 100).toFixed(1);
    const litCompare = urban.literacy_rate > rural.literacy_rate ? L('higherLit', lang) : L('lowerLit', lang);
    r += `\n> 💡 **${L('insight', lang)}**: ${urbanization}% ${L('urbanization', lang)}. ${lang === 'kn' ? 'ನಗರ ಪ್ರದೇಶಗಳಲ್ಲಿ' : 'Urban areas have'} ${litCompare} (${urban.literacy_rate}% vs ${rural.literacy_rate}%)`;

    return r;
}

function generateListResponse(items, metrics, allData, lang) {
    const metric = metrics[0] || 'population';
    const metricInfo = METRICS[metric];
    const districtData = items.filter(d => d.level === 'DISTRICT' && d.tru === 'Total');
    const sorted = [...districtData].sort((a, b) => (b[metricInfo.field] || 0) - (a[metricInfo.field] || 0));

    let r = `## 📋 ${lang === 'kn' ? 'ಕರ್ನಾಟಕ ಜಿಲ್ಲೆಗಳು' : 'Karnataka Districts'} - ${M(metric, lang)}\n`;
    r += `*${L('censusYear', lang)}*\n\n`;
    r += `| ${L('rank', lang)} | ${L('district', lang)} | ${M(metric, lang)} |\n|------|----------|----------|\n`;

    sorted.forEach((item, idx) => {
        r += `| ${idx + 1} | ${item.name} | ${formatValue(item[metricInfo.field], metric, lang)} |\n`;
    });

    return r;
}

/**
 * Main response generator with bilingual support
 */
export function generateTemplateResponse(parsedQuery, results, allData = null, language = 'en') {
    const lang = language === 'kn' ? 'kn' : 'en';

    if (!results || results.length === 0) {
        return L('notFound', lang);
    }

    const { metrics, intent, areaType } = parsedQuery;
    const data = allData || results;

    let filteredResults = results;
    if (areaType && !['rural_urban', 'comparison'].includes(intent.type)) {
        const areaFiltered = results.filter(r => r.tru === areaType);
        if (areaFiltered.length > 0) filteredResults = areaFiltered;
    } else if (!areaType && intent.type !== 'rural_urban') {
        const totalFiltered = results.filter(r => r.tru === 'Total');
        if (totalFiltered.length > 0) filteredResults = totalFiltered;
    }

    if (intent.type === 'rural_urban' || (parsedQuery.original.toLowerCase().includes('rural') && parsedQuery.original.toLowerCase().includes('urban'))) {
        return generateRuralUrbanResponse(results, metrics, data, lang);
    }

    if (intent.modifier === 'highest' || intent.modifier === 'lowest') {
        return generateSuperlativeResponse(data, metrics, intent.modifier, data, lang);
    }

    if (intent.type === 'comparison' && filteredResults.length >= 2) {
        return generateComparisonResponse(filteredResults.slice(0, 2), metrics, data, lang);
    }

    if (intent.type === 'listing') {
        return generateListResponse(data, metrics, data, lang);
    }

    return generateDetailedResponse(filteredResults[0], metrics, data, lang);
}
