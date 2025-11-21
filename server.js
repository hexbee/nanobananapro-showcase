const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());

// Configure Multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'upload');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Fix for UTF-8 filenames (e.g. Chinese characters)
        // Multer/Busboy often parses non-ASCII filenames as latin1, so we need to convert back to buffer and then to utf8
        const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
        cb(null, originalName);
    }
});

const upload = multer({ storage: storage });

// Serve static files (frontend)
app.use(express.static(__dirname));
// Explicitly serve uploads if not covered by above (it is, but good to know)
app.use('/upload', express.static(path.join(__dirname, 'upload')));

// Metadata file path
const METADATA_FILE = path.join(__dirname, 'upload', 'metadata.json');

// Helper to get metadata
const getMetadata = () => {
    if (!fs.existsSync(METADATA_FILE)) return {};
    try {
        return JSON.parse(fs.readFileSync(METADATA_FILE, 'utf8'));
    } catch (e) {
        return {};
    }
};

// Helper to save metadata
const saveMetadata = (data) => {
    fs.writeFileSync(METADATA_FILE, JSON.stringify(data, null, 2));
};

// API: Get all images
app.get('/api/images', (req, res) => {
    const uploadDir = path.join(__dirname, 'upload');

    if (!fs.existsSync(uploadDir)) {
        return res.json([]);
    }

    fs.readdir(uploadDir, (err, files) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to list images' });
        }

        const metadata = getMetadata();

        // Filter for image files only
        const imageFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext);
        });

        // Map to objects, using metadata if available, else filename
        const images = imageFiles.map(file => ({
            src: `upload/${file}`,
            alt: metadata[file] || path.parse(file).name // Use metadata or filename
        }));

        // Optional: Sort by newest (if we tracked dates) or just reverse to show new uploads first?
        // Filesystem order is arbitrary. Let's just return them.
        // If we want "newest first" for the session, we can rely on client prepending.
        // But for persistent order, we'd need more data. 
        // Let's just return the list.
        res.json(images);
    });
});

// API: Upload image
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const altText = req.body.altText || path.parse(req.file.originalname).name;
    const filename = req.file.filename;

    // Save metadata
    const metadata = getMetadata();
    metadata[filename] = altText;
    saveMetadata(metadata);

    res.json({
        src: `upload/${filename}`,
        alt: altText
    });
});

// API: Delete image
app.delete('/api/images/:filename', (req, res) => {
    const filename = path.basename(req.params.filename); // Sanitize filename
    const uploadDir = path.join(__dirname, 'upload');
    const filePath = path.join(uploadDir, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'File not found' });
    }

    try {
        // Delete file
        fs.unlinkSync(filePath);

        // Update metadata
        const metadata = getMetadata();
        if (metadata[filename]) {
            delete metadata[filename];
            saveMetadata(metadata);
        }

        res.json({ success: true, message: 'Image deleted successfully' });
    } catch (err) {
        console.error('Error deleting file:', err);
        res.status(500).json({ error: 'Failed to delete image' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
