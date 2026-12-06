const path = require('path')
const fs = require('fs/promises')
const logger = require('./logger')

const UPLOAD_DIR = path.resolve(__dirname, '..', 'uploads')

const removeUpload = async (filename) => {
	if (!filename) return
	try {
		await fs.unlink(path.join(UPLOAD_DIR, path.basename(filename)))
	} catch (err) {
		if (err.code !== 'ENOENT') {
			logger.warn('Could not delete upload', { filename, error: err.message })
		}
	}
}

module.exports = { UPLOAD_DIR, removeUpload }
