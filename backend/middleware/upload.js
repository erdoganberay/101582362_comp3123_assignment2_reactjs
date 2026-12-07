const crypto = require('crypto')
const multer = require('multer')
const AppError = require('../utils/AppError')
const { UPLOAD_DIR } = require('../utils/uploads')

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

const storage = multer.diskStorage({
	destination: UPLOAD_DIR,
	filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED[file.mimetype]),
})

const fileFilter = (req, file, cb) => {
	if (ALLOWED[file.mimetype]) return cb(null, true)
	cb(new AppError('Invalid file type', 400, [
		{ field: 'profile_picture', message: 'Only JPG, PNG or WEBP images are allowed' },
	]))
}

module.exports = multer({
	storage,
	fileFilter,
	limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('profile_picture')
