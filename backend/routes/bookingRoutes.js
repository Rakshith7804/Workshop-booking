const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { idParamSchema } = require('../validators/workshopValidator');
const { getMyBookings, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

router.use(protect, authorize('user'));

router.get('/me', getMyBookings);
router.post('/:id/cancel', validate(idParamSchema, 'params'), cancelBooking);

module.exports = router;