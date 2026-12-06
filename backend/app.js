// Builds the Express app: middleware first, then routes.
const helmet = require('helmet')
const { UPLOAD_DIR } = require('./utils/uploads')
const cors = require('cors')
const env = require('./config/env')
const express = require('express')
const morgan = require('morgan')
const { apiLimiter } = require('./middleware/rateLimiter')
const logger = require('./utils/logger')
const healthRoutes = require('./routes/health.routes')
const userRoutes = require('./routes/user.routes')
const employeeRoutes = require('./routes/employee.routes')
const { notFound, errorHandler } = require('./middleware/errorHandler')

const app = express()

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })) 
app.use(cors({
	origin: env.frontendUrl,    
	methods: ['GET', 'POST', 'PUT', 'DELETE'],
	allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use('/api', apiLimiter)                         
app.use(express.json({ limit: '10kb' }))

app.use(morgan(':method :url :status :response-time ms', {
	stream: { write: (line) => logger.info(line.trim()) },
}))


// Routes
app.use('/health', healthRoutes)
app.use('/api/v1/user', userRoutes)
app.use('/api/v1/emp', employeeRoutes)

app.use('/uploads', express.static(UPLOAD_DIR, { index: false }))

app.use(notFound)
app.use(errorHandler)

module.exports = app
