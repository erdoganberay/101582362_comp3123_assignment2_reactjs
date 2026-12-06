// Mounted at /api/v1/emp. Every route requires a valid JWT.
const upload = require('../middleware/upload')
const express = require('express')
const authenticate = require('../middleware/auth')
const validate = require('../middleware/validate')
const { createRules, updateRules, eidParam, eidQuery, searchRules } = require('../validators/employee.validators')
const { list, create, getOne, update, remove,search } = require('../controllers/employee.controller')

const router = express.Router()

router.use(authenticate)

router.get('/employees', list)
router.get('/employees/search', searchRules, validate, search)
router.post('/employees', upload, createRules, validate, create)
router.get('/employees/:eid', eidParam, validate, getOne)
router.put('/employees/:eid', upload, eidParam, updateRules, validate, update)
router.delete('/employees', eidQuery, validate, remove)

module.exports = router
