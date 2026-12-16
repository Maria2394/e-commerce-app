
import express from 'express';
import pool from '../middleware/db.js';
import authenticateToken from '../middleware/authenticateToken.js';


const router = express.Router();

/**
 * @openapi
 * /orders/currentOrder/{orderId}:
 *   get:
 *     summary: View a specific order
 *     description: Retrieves an order and its products, provided the order belongs to the authenticated user.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         description: ID of the order
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 order:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     total:
 *                       type: number
 *                     payment_status:
 *                       type: string
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       product_id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       image:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       price:
 *                         type: number
 *                       subtotal:
 *                         type: number
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Order not found
 *       500:
 *         description: Unable to retrieve order
 */

// VIEW CURRENT ORDER
router.get('/currentOrder/:orderId', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { orderId } = req.params;

        // 1. Find the order belonging to the user
        const orders = await pool.query(
            `SELECT id, total, payment_status, created_at
             FROM orders
             WHERE id = $1 AND user_id = $2`,
            [orderId, userId]
        );

        if (orders.rows.length === 0) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        // 2. Retrieve products belonging to the order
        const items = await pool.query(
            `SELECT
                oi.product_id,
                p.name,
                p.image,
                oi.quantity,
                oi.price,
                (oi.quantity * oi.price) AS subtotal
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = $1`,
            [orderId]
        );

        return res.status(200).json({
            order: orders.rows[0],
            items: items.rows
        });

    } catch (error) {
        console.error('Current order error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve order'
        });
    }
});


/**
 * @openapi
 * /orders/orderHistory:
 *   get:
 *     summary: View order history
 *     description: Retrieves all orders belonging to the authenticated user, ordered from newest to oldest.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order history retrieved successfully
 *                 orders:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       total:
 *                         type: number
 *                       payment_status:
 *                         type: string
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Unable to retrieve order history
 */

// VIEW ORDER HISTORY
router.get('/orderHistory', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Retrieve all orders belonging to the user
        const orders = await pool.query(
            `SELECT id, total, payment_status, created_at
             FROM orders
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: 'Order history retrieved successfully',
            orders: orders.rows
        });

    } catch (error) {
        console.error('Order history error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve order history'
        });
    }
});

export default router;
