const express = require('express');
const router = express.Router();

const userController = require('../../controllers/user.controller');
const verifyToken = require('../../middlewares/auth.middleware');
const requireAdmin = require('../../middlewares/requireAdmin.middleware');

router.get('/', verifyToken, requireAdmin, userController.list);
router.delete('/:id', verifyToken, requireAdmin, userController.remove);

module.exports = router;
