
import express from 'express';
import pool from '../middleware/db.js';
import authenticateToken from '../middleware/authenticateToken.js';

const router = express.Router();

/**
 * @openapi
 * /orders/checkout:
 *   post:
 *     summary: Checkout and place an order
 *     description: Processes the authenticated user's cart, simulates payment, creates an order and its order items, and clears the cart.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order placed successfully!
 *                 orderId:
 *                   type: integer
 *                   example: 15
 *                 total:
 *                   type: string
 *                   example: "49.99"
 *       400:
 *         description: Cart is empty or payment failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   examples:
 *                     emptyCart:
 *                       value: Your cart is empty
 *                     paymentFailed:
 *                       value: Payment failed
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Cart not found
 *       500:
 *         description: Unable to complete checkout
 */
// CHECKOUT
router.post('/checkout', authenticateToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const userId = req.user.userId;

        await client.query('BEGIN');

        // 1. Validate that cart exists
        const carts = await client.query(
            'SELECT id FROM carts WHERE user_id = $1',
            [userId]
        );

        if (carts.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const cartId = carts.rows[0].id;

        // 2. Retrieve cart items
        const items = await client.query(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.name,
                p.price
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = $1
             FOR UPDATE`,
            [cartId]
        );

        if (items.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Your cart is empty'
            });
        }

        // 3. Calculate total
        let total = 0;

        for (const item of items.rows) {
            total += Number(item.price) * item.quantity;
        }

        // 4. Simulate payment
        const paymentSuccessful = true;

        if (!paymentSuccessful) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Payment failed'
            });
        }

        // 5. Create order
        const orderResult = await client.query(
            `INSERT INTO orders
             (user_id, total, payment_status)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [userId, total.toFixed(2), 'paid']
        );

        const orderId = orderResult.rows[0].id;

        // 6. Create order items
        for (const item of items.rows) {
            await client.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES ($1, $2, $3, $4)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        // 7. Clear cart
        await client.query(
            'DELETE FROM cart_items WHERE cart_id = $1',
            [cartId]
        );

        await client.query('COMMIT');

        return res.status(200).json({
            message: 'Order placed successfully!',
            orderId,
            total: total.toFixed(2)
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Checkout error:', error);

        return res.status(500).json({
            message: 'Unable to complete checkout'
        });

    } finally {
        client.release();
    }
});
export default router;