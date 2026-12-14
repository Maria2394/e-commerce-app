
import express from 'express';
import pool from '../middleware/db.js';

const router = express.Router();

// CHECKOUT
router.post('/checkout', async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const userId = req.user.id;

        await connection.beginTransaction();

        // 1. Validate that cart exists
        const [carts] = await connection.execute(
            'SELECT id FROM carts WHERE user_id = ?',
            [userId]
        );

        if (carts.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const cartId = carts[0].id;

        // 2. Retrieve cart items
        const [items] = await connection.execute(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.name,
                p.price
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?
             FOR UPDATE`,
            [cartId]
        );

        if (items.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                message: 'Your cart is empty'
            });
        }

        // 3. Calculate total
        let total = 0;

        for (const item of items) {
            total += Number(item.price) * item.quantity;
        }

        // 4. Simulate payment
        const paymentSuccessful = true;

        if (!paymentSuccessful) {
            await connection.rollback();
            return res.status(400).json({
                message: 'Payment failed'
            });
        }

        // 5. Create order
        const [orderResult] = await connection.execute(
            `INSERT INTO orders
             (user_id, total, payment_status)
             VALUES (?, ?, ?)`,
            [userId, total.toFixed(2), 'paid']
        );

        const orderId = orderResult.insertId;

        // 6. Create order items
        for (const item of items) {
            await connection.execute(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        // 7. Clear cart
        await connection.execute(
            'DELETE FROM cart_items WHERE cart_id = ?',
            [cartId]
        );

        await connection.commit();

        return res.status(200).json({
            message: 'Order placed successfully!',
            orderId,
            total: total.toFixed(2)
        });

    } catch (error) {
        await connection.rollback();

        console.error('Checkout error:', error);

        return res.status(500).json({
            message: 'Unable to complete checkout'
        });

    } finally {
        connection.release();
    }
});

export default router;
