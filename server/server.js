const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
});

// In-memory storage for companies (could be replaced with a database)
let companies = [];

// Upload and parse CSV endpoint
app.post('/api/upload-csv', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const fileContent = fs.readFileSync(filePath, 'utf8');

        // Parse CSV
        Papa.parse(fileContent, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                // Log headers and first row for debugging
                console.log('CSV Headers:', results.meta.fields);
                if (results.data.length > 0) {
                    console.log('First row sample:', results.data[0]);
                }

                // Map to company structure
                companies = results.data.map(row => mapToCompany(row));

                // Clean up uploaded file
                fs.unlinkSync(filePath);

                res.json({
                    success: true,
                    count: companies.length,
                    data: companies
                });
            },
            error: (error) => {
                fs.unlinkSync(filePath);
                res.status(500).json({ error: error.message });
            }
        });
    } catch (error) {
        console.error('Error processing CSV:', error);
        res.status(500).json({ error: 'Failed to process CSV file' });
    }
});

// Get all companies
app.get('/api/companies', (req, res) => {
    res.json({
        success: true,
        count: companies.length,
        data: companies
    });
});

// Get single company by SIRET
app.get('/api/companies/:siret', (req, res) => {
    const company = companies.find(c => c.siret === req.params.siret);
    if (company) {
        res.json({ success: true, data: company });
    } else {
        res.status(404).json({ error: 'Company not found' });
    }
});

// Search companies
app.get('/api/search', (req, res) => {
    const { q } = req.query;
    if (!q) {
        return res.json({ success: true, data: companies });
    }

    const searchTerm = q.toLowerCase();
    const results = companies.filter(company =>
        company.denomination.toLowerCase().includes(searchTerm) ||
        company.siren.includes(searchTerm) ||
        company.siret.includes(searchTerm) ||
        company.city.toLowerCase().includes(searchTerm)
    );

    res.json({ success: true, count: results.length, data: results });
});

// Clear data
app.delete('/api/companies', (req, res) => {
    companies = [];
    res.json({ success: true, message: 'All companies deleted' });
});

// Helper function to map CSV row to Company object
function mapToCompany(row) {
    // Try to find address fields
    const address = row['geo_adresse'] ||
        row['adresse'] ||
        row['l4_normalisee'] ||
        row['l6_normalisee'] ||
        (row['numeroVoieEtablissement'] ? `${row['numeroVoieEtablissement']} ${row['typeVoieEtablissement']} ${row['libelleVoieEtablissement']}` : '') ||
        'N/A';

    // Try to find city
    const city = row['libelleCommuneEtablissement'] ||
        row['ville'] ||
        row['libelle_commune'] ||
        row['commune'] ||
        '';

    // Try to find postal code
    const postalCode = row['codePostalEtablissement'] ||
        row['code_postal'] ||
        row['cp'] ||
        '';

    // Try to find denomination
    const denomination = row['denominationUniteLegale'] ||
        row['nomUniteLegale'] ||
        row['denomination'] ||
        row['enseigne1Etablissement'] ||
        row['Nom'] ||
        'N/A';

    // Try to find Lambert coordinates
    const lambertX = parseNumber(row['coordonneeLambertAbscisseEtablissement'] || row['x_lambert93'] || row['lambert_x']);
    const lambertY = parseNumber(row['coordonneeLambertOrdonneeEtablissement'] || row['y_lambert93'] || row['lambert_y']);

    let latitude = parseNumber(row['latitude'] || row['lat'] || (row['geo_point'] ? row['geo_point'].split(',')[0] : null));
    let longitude = parseNumber(row['longitude'] || row['lon'] || row['lng'] || (row['geo_point'] ? row['geo_point'].split(',')[1] : null));

    // Convert Lambert 93 to WGS84 if needed
    if ((!latitude || !longitude) && lambertX && lambertY) {
        const wgs84 = lambert93ToWGS84(lambertX, lambertY);
        latitude = wgs84.latitude;
        longitude = wgs84.longitude;
    }

    return {
        siren: row['siren'] || row['SIREN'] || '',
        siret: row['siret'] || row['SIRET'] || '',
        denomination: denomination,
        address: address,
        postalCode: postalCode,
        city: city,
        latitude: latitude,
        longitude: longitude,
        fullData: row
    };
}

// Lambert 93 to WGS84 conversion (approximate but sufficient for display)
function lambert93ToWGS84(x, y) {
    // Constants for Lambert 93
    const a = 6378137; // semi-major axis of the ellipsoid
    const e = 0.08181919106; // first eccentricity
    const lc = 44 * Math.PI / 180; // latitude of origin
    const c = 11754255.426; // constant of projection
    const n = 0.7256077650; // exponent of projection
    const xs = 700000; // false easting
    const ys = 12655612.050; // false northing

    const dx = x - xs;
    const dy = ys - y;
    const R = Math.sqrt(dx * dx + dy * dy);
    const gamma = Math.atan2(dx, dy);
    const latIso = -1 / n * Math.log(Math.abs(R / c));

    let lat = 2 * Math.atan(Math.exp(latIso)) - Math.PI / 2;

    // Iterative calculation for latitude
    for (let i = 0; i < 5; i++) {
        lat = 2 * Math.atan(Math.pow((1 + e * Math.sin(lat)) / (1 - e * Math.sin(lat)), e / 2) * Math.exp(latIso)) - Math.PI / 2;
    }

    const lon = (gamma / n) + (3 * Math.PI / 180);

    return {
        latitude: lat * 180 / Math.PI,
        longitude: lon * 180 / Math.PI
    };
}

function parseNumber(value) {
    if (!value) return undefined;
    const num = parseFloat(value);
    return isNaN(num) ? undefined : num;
}

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   POST /api/upload-csv - Upload CSV file`);
    console.log(`   GET  /api/companies - Get all companies`);
    console.log(`   GET  /api/companies/:siret - Get company by SIRET`);
    console.log(`   GET  /api/search?q=term - Search companies`);
    console.log(`   DELETE /api/companies - Clear all data`);
});
