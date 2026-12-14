
import express from 'express';
import pool from '../middleware/db.js';

const router = express.Router();

// VIEW CURRENT ORDER
router.get('/currentOrder/:orderId', async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.params;

        // 1. Find the order belonging to the user
        const [orders] = await pool.execute(
            `SELECT id, total, payment_status, created_at
             FROM orders
             WHERE id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        // 2. Retrieve products belonging to the order
        const [items] = await pool.execute(
            `SELECT
                oi.product_id,
                p.name,
                p.image,
                oi.quantity,
                oi.price,
                (oi.quantity * oi.price) AS subtotal
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [orderId]
        );

        return res.status(200).json({
            order: orders[0],
            items
        });

    } catch (error) {
        console.error('Current order error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve order'
        });
    }
});


// VIEW ORDER HISTORY
router.get('/orderHistory', async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Retrieve all orders belonging to the user
        const [orders] = await pool.execute(
            `SELECT id, total, payment_status, created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: 'Order history retrieved successfully',
            orders
        });

    } catch (error) {
        console.error('Order history error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve order history'
        });
    }
});

export default router;
