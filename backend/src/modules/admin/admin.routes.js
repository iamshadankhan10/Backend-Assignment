const express = require('express');
const { protect, authorize } = require('../../middleware/auth');
const User = require('../user/user.model');
const Task = require('../task/task.model');

const router = express.Router();

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Retrieve system stats (Admin Only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stats retrieved successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Forbidden - Requires admin role
 */
router.get('/stats', protect, authorize('admin'), async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTasks = await Task.countDocuments();

    // Group tasks by status
    const statusCounts = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Format stats response
    const stats = {
      totalUsers,
      totalTasks,
      statusBreakdown: {
        pending: 0,
        'in-progress': 0,
        completed: 0,
      },
    };

    statusCounts.forEach((item) => {
      if (item._id in stats.statusBreakdown) {
        stats.statusBreakdown[item._id] = item.count;
      }
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
