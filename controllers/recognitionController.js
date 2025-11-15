const { recognizeIngredients } = require('../services/recognize');
const multer = require('multer');

// Configure multer for memory storage (no disk writes needed)
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept only image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
});

// Middleware for single file upload
const uploadSingle = upload.single('image');

/**
 * POST /api/recognize/ingredients
 * Recognizes ingredients from an uploaded image
 */
const recognizeImageIngredients = (req, res, next) => {
    uploadSingle(req, res, async (err) => {
        if (err) {
            return res.status(400).json({
                message: err.message || 'File upload error'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: 'No image file provided'
            });
        }

        try {
            const imageBuffer = req.file.buffer;
            const mimeType = req.file.mimetype;

            const result = await recognizeIngredients(imageBuffer, mimeType);
            
            res.json({
                success: true,
                ingredients: result.ingredients || []
            });
        } catch (error) {
            console.error('Recognition error:', error);
            res.status(500).json({
                message: error.message || 'Failed to recognize ingredients'
            });
        }
    });
};

module.exports = {
    recognizeImageIngredients
};

