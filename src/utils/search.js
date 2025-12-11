import Fuse from 'fuse.js';

// Fuse.js search engine for local retrieval
let fuseInstance = null;
let censusDataRef = null;

/**
 * Initialize Fuse.js with census data
 * @param {Array} data - Census dataset
 * @returns {Fuse} Fuse instance
 */
export function initializeSearch(data) {
    censusDataRef = data;
    const options = {
        keys: [
            { name: 'name', weight: 0.6 },
            { name: 'level', weight: 0.2 },
            { name: 'tru', weight: 0.1 },
            { name: 'year', weight: 0.1 }
        ],
        threshold: 0.4,
        includeScore: true,
        includeMatches: true,
        minMatchCharLength: 2,
        ignoreLocation: true
    };

    fuseInstance = new Fuse(data, options);
    return fuseInstance;
}

/**
 * Search census data by district/state name (direct match)
 * @param {string} districtName - Name to search
 * @returns {Array} Matching records
 */
export function searchByName(districtName) {
    if (!censusDataRef) return [];

    const normalized = districtName.toLowerCase().trim();
    return censusDataRef.filter(item =>
        item.name.toLowerCase().includes(normalized) ||
        item.name.toLowerCase().replace(/\s+/g, '') === normalized.replace(/\s+/g, '')
    );
}

/**
 * Search census data using extracted places or fuzzy search
 * @param {string} query - Search query  
 * @param {number} limit - Maximum results to return
 * @param {Array} places - Extracted place names from NLP
 * @returns {Array} Search results with scores
 */
export function searchCensusData(query, limit = 10, places = []) {
    if (!fuseInstance || !censusDataRef) {
        console.error('Search not initialized. Call initializeSearch first.');
        return [];
    }

    // First try direct name match if places were extracted
    if (places && places.length > 0) {
        let directResults = [];
        for (const place of places) {
            const matches = searchByName(place);
            directResults = [...directResults, ...matches];
        }
        if (directResults.length > 0) {
            // Remove duplicates by id
            const seen = new Set();
            return directResults.filter(item => {
                if (seen.has(item.id)) return false;
                seen.add(item.id);
                return true;
            }).slice(0, limit).map(item => ({
                ...item,
                score: 0,
                matches: []
            }));
        }
    }

    // Check for state-level query
    if (query.toLowerCase().includes('karnataka') || query.toLowerCase().includes('state')) {
        const stateResults = censusDataRef.filter(item => item.level === 'STATE');
        if (stateResults.length > 0) {
            return stateResults.map(item => ({ ...item, score: 0, matches: [] }));
        }
    }

    // Fallback to fuzzy search with individual words
    const words = query.split(/\s+/).filter(w => w.length > 2);
    let allResults = [];

    for (const word of words) {
        const results = fuseInstance.search(word, { limit: limit * 2 });
        allResults = [...allResults, ...results];
    }

    // Also try full query
    const fullResults = fuseInstance.search(query, { limit });
    allResults = [...allResults, ...fullResults];

    // Deduplicate by id and sort by score
    const seen = new Set();
    const uniqueResults = allResults.filter(result => {
        if (seen.has(result.item.id)) return false;
        seen.add(result.item.id);
        return true;
    }).sort((a, b) => a.score - b.score);

    // If still no results, return all district totals
    if (uniqueResults.length === 0) {
        return censusDataRef
            .filter(item => item.level === 'DISTRICT' && item.tru === 'Total')
            .slice(0, limit)
            .map(item => ({
                ...item,
                score: 0.5,
                matches: []
            }));
    }

    return uniqueResults.slice(0, limit).map(result => ({
        ...result.item,
        score: result.score,
        matches: result.matches
    }));
}

/**
 * Get all records matching a specific name
 * @param {Array} data - Census dataset
 * @param {string} name - Name to search
 * @returns {Array} Matching records
 */
export function getByName(data, name) {
    return data.filter(item =>
        item.name.toLowerCase().includes(name.toLowerCase())
    );
}

/**
 * Get records by year
 * @param {Array} data - Census dataset
 * @param {number} year - Year
 * @returns {Array} Matching records
 */
export function getByYear(data, year) {
    return data.filter(item => item.year === year);
}

/**
 * Generate facts from search results for LLM context
 * @param {Array} results - Search results
 * @returns {Array} Formatted facts
 */
export function generateFacts(results) {
    return results.map(item => ({
        name: item.name,
        level: item.level,
        tru: item.tru,
        year: item.year,
        population: item.population,
        male_population: item.male_population,
        female_population: item.female_population,
        literacy_rate: item.literacy_rate,
        sex_ratio: item.sex_ratio,
        households: item.households,
        sc_population: item.sc_population,
        st_population: item.st_population,
        total_workers: item.total_workers,
        cultivators: item.cultivators,
        agricultural_labourers: item.agricultural_labourers
    }));
}

export { fuseInstance };
