
import express from 'express';
import pool from '../middleware/db.js';

const router = express.Router();

// Helper: Get or create a user's cart
const getOrCreateCart = async (userId) => {
    await pool.execute(
        'INSERT IGNORE INTO carts (user_id) VALUES (?)',
        [userId]
    );

    const [cart] = await pool.execute(
        'SELECT id FROM carts WHERE user_id = ?',
        [userId]
    );

    return cart[0].id;
};

// ADD TO CART
router.post('/addToCart', async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity = 1 } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'A valid product ID and quantity are required'
            });
        }

        // Check that the product exists
        const [products] = await pool.execute(
            'SELECT id FROM products WHERE id = ?',
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const cartId = await getOrCreateCart(userId);

        // Add product or increase existing quantity
        await pool.execute(
            `INSERT INTO cart_items (cart_id, product_id, quantity)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
            [cartId, productId, quantity]
        );

        return res.status(200).json({
            message: 'Product added to cart successfully'
        });

    } catch (error) {
        console.error('Add to cart error:', error);

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
});


// REMOVE FROM CART
router.delete('/removeFromCart', async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        if (!productId) {
            return res.status(400).json({
                message: 'Product ID is required'
            });
        }

        const [carts] = await pool.execute(
            'SELECT id FROM carts WHERE user_id = ?',
            [userId]
        );

        if (carts.length === 0) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const cartId = carts[0].id;

        const [result] = await pool.execute(
            'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
            [cartId, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found in cart'
            });
        }

        return res.status(200).json({
            message: 'Product removed from cart successfully'
        });

    } catch (error) {
        console.error('Remove from cart error:', error);

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
});


// VIEW CART
router.get('/cart', async (req, res) => {
    try {
        const userId = req.user.id;

        const [carts] = await pool.execute(
            'SELECT id FROM carts WHERE user_id = ?',
            [userId]
        );

        if (carts.length === 0) {
            return res.status(200).json({
                items: [],
                total: 0
            });
        }

        const cartId = carts[0].id;

        const [items] = await pool.execute(
            `SELECT
                cart_items.id AS cartItemId,
                products.id AS productId,
                products.name,
                products.price,
                products.image,
                cart_items.quantity,
                (products.price * cart_items.quantity) AS subtotal
             FROM cart_items
             JOIN products ON cart_items.product_id = products.id
             WHERE cart_items.cart_id = ?`,
            [cartId]
        );

        const total = items.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );

        return res.status(200).json({
            items,
            total
        });

    } catch (error) {
        console.error('View cart error:', error);

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
});

export default router;
