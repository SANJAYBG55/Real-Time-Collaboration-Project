const express = require('express');
const router = express.Router();
const {
  createRoom,
  getRooms,
  getRoom,
  joinRoom,
  leaveRoom,
  getRoomMembers,
  getMyRooms
} = require('../controllers/roomController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getRooms)
  .post(createRoom);

router.get('/my-rooms', getMyRooms);

router.route('/:id')
  .get(getRoom);

router.post('/:id/join', joinRoom);
router.post('/:id/leave', leaveRoom);
router.get('/:id/members', getRoomMembers);

module.exports = router;
