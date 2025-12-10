const multer = require('multer');
const path = require('path');

// Ensure only images are accepted
const allowedTypes =
    new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

const fileFilter = (req, file, cb) => {
  if (allowedTypes.has(file.mimetype)) return cb(null, true);
  cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WEBP are allowed.'));
};

// Multer disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');  // make sure this folder exists
  },
  filename: (req, file, cb) => {
    // sanitize original name (remove spaces and weird chars)
    const base = path.parse(file.originalname)
                     .name.replace(/\s+/g, '_')
                     .replace(/[^\w.-]/g, '');
    const ext = path.extname(file.originalname)
                    .toLowerCase();           // keeps .jpg / .png etc.
    cb(null, `${Date.now()}-${base}${ext}`);  // <-- use backticks
  },
});

const upload = multer({
  storage,
  fileFilter,
  limits: {fileSize: 5 * 1024 * 1024},  // 5 MB, tweak as needed
});

module.exports = upload;
