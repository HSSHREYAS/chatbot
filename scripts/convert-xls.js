/**
 * Script to convert Karnataka Census XLS data to JSON format
 * Run with: node scripts/convert-xls.js
 */

import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the XLS file
const xlsPath = path.join(__dirname, '..', 'data.xls');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'karnataka_census_2011.json');

console.log('📂 Reading XLS file:', xlsPath);
const workbook = XLSX.readFile(xlsPath);
const sheetName = workbook.SheetNames[0];
const rawData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

console.log(`📊 Found ${rawData.length} rows in sheet "${sheetName}"`);

// Transform data to a cleaner format for chatbot use
const transformedData = rawData
    .filter(row => row.Level === 'DISTRICT' || row.Level === 'STATE') // Only district and state level
    .map((row, index) => {
        // Calculate literacy rate
        const totalPop = row['Total Population Person'] || 0;
        const pop06 = row['Population in the age group 0-6 Person'] || 0;
        const literates = row['Literates Population Person'] || 0;
        const literacyBase = totalPop - pop06;
        const literacyRate = literacyBase > 0 ? ((literates / literacyBase) * 100).toFixed(2) : 0;

        // Calculate sex ratio (females per 1000 males)
        const malePop = row['Total Population Male'] || 0;
        const femalePop = row['Total Population Female'] || 0;
        const sexRatio = malePop > 0 ? Math.round((femalePop / malePop) * 1000) : 0;

        return {
            id: index + 1,
            level: row.Level,
            name: row.Name,
            tru: row.TRU, // Total/Rural/Urban
            year: 2011,

            // Population
            households: row['No of Households'] || 0,
            population: row['Total Population Person'] || 0,
            male_population: row['Total Population Male'] || 0,
            female_population: row['Total Population Female'] || 0,

            // Age group 0-6
            population_0_6: row['Population in the age group 0-6 Person'] || 0,
            population_0_6_male: row['Population in the age group 0-6 Male'] || 0,
            population_0_6_female: row['Population in the age group 0-6 Female'] || 0,

            // SC/ST
            sc_population: row['Scheduled Castes population Person'] || 0,
            st_population: row['Scheduled Tribes population Person'] || 0,

            // Literacy
            literates: row['Literates Population Person'] || 0,
            literates_male: row['Literates Population Male'] || 0,
            literates_female: row['Literates Population Female'] || 0,
            illiterates: row['Illiterate Persons'] || 0,
            literacy_rate: parseFloat(literacyRate),

            // Calculated metrics
            sex_ratio: sexRatio,

            // Workers
            total_workers: row['Total Worker Population Person'] || 0,
            main_workers: row['Main Working Population Person'] || 0,
            marginal_workers: row['Marginal Worker Population Person'] || 0,
            cultivators: row['Main Cultivator Population Person'] || 0,
            agricultural_labourers: row['Main Agricultural Labourers Population Person'] || 0,
            non_workers: row['Non Working Population Person'] || 0
        };
    });

// Write the transformed JSON
fs.writeFileSync(outputPath, JSON.stringify(transformedData, null, 2));
console.log(`✅ Converted ${transformedData.length} records to JSON`);
console.log(`📄 Output saved to: ${outputPath}`);

// Show sample
console.log('\n📋 Sample record:');
console.log(JSON.stringify(transformedData[0], null, 2));
