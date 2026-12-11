const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const {
  createWorkshopSchema,
  listWorkshopsQuerySchema,
  idParamSchema,
} = require('../validators/workshopValidator');
const { createWorkshop, listWorkshops } = require('../controllers/workshopController');
const { bookWorkshop } = require('../controllers/bookingController');

const router = express.Router();

router.use(protect); // every workshop route requires login

router.get('/', validate(listWorkshopsQuerySchema, 'query'), listWorkshops);
router.post('/', authorize('admin'), validate(createWorkshopSchema), createWorkshop);
router.post('/:id/book', authorize('user'), validate(idParamSchema, 'params'), bookWorkshop);

module.exports = router;