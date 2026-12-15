
import express from 'express';
import pool from '../middleware/db.js';
import authenticateToken from '../middleware/authenticateToken.js';

const router = express.Router();

// Helper: Get or create a user's cart
const getOrCreateCart = async (userId) => {
    // Create a cart if one doesn't already exist
    await pool.query(
        `INSERT INTO carts (user_id)
         VALUES ($1)
         ON CONFLICT (user_id) DO NOTHING`,
        [userId]
    );

    // Retrieve the cart ID
    const cart = await pool.query(
        'SELECT id FROM carts WHERE user_id = $1',
        [userId]
    );

    return cart.rows[0].id;
};

/**
 * @openapi
 * /cart/addToCart:
 *   post:
 *     summary: Add a product to cart
 *     description: Adds a product to the authenticated user's cart. If the product already exists, its quantity is increased.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: integer
 *                 example: 5
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 minimum: 1
 *                 example: 2
 *     responses:
 *       200:
 *         description: Product added to cart successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Product added to cart successfully
 *       400:
 *         description: Invalid product ID or quantity
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Product not found
 *       500:
 *         description: Internal server error
 */
// ADD TO CART
router.post('/addToCart', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity = 1 } = req.body;

        if (
            !Number.isInteger(productId) ||
            productId < 1 ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: 'A valid product ID and quantity are required'
            });
        }

        // Check that the product exists
        const products = await pool.query(
            'SELECT id FROM products WHERE id = $1',
            [productId]
        );

        if (products.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const cartId = await getOrCreateCart(userId);

        // Add product or increase existing quantity
        await pool.query(
            `INSERT INTO cart_items (cart_id, product_id, quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT (cart_id, product_id)
             DO UPDATE SET quantity =
                 cart_items.quantity + EXCLUDED.quantity`,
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

/**
 * @openapi
 * /cart/removeFromCart:
 *   delete:
 *     summary: Remove a product from cart
 *     description: Removes a specified product from the authenticated user's cart.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       200:
 *         description: Product removed from cart successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Product removed from cart successfully
 *       400:
 *         description: Product ID is required
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Cart or product not found
 *       500:
 *         description: Internal server error
 */
// REMOVE FROM CART
router.delete('/removeFromCart', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId } = req.body;

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                message: 'A valid product ID is required'
            });
        }

        // Find the user's cart
        const carts = await pool.query(
            'SELECT id FROM carts WHERE user_id = $1',
            [userId]
        );

        if (carts.rows.length === 0) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const cartId = carts.rows[0].id;

        // Remove product from cart
        const result = await pool.query(
            `DELETE FROM cart_items
             WHERE cart_id = $1 AND product_id = $2
             RETURNING id`,
            [cartId, productId]
        );

        if (result.rows.length === 0) {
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

/**
 * @openapi
 * /cart/cart:
 *   get:
 *     summary: View shopping cart
 *     description: Retrieves all products in the authenticated user's cart, including quantities, subtotals and the total price.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       cartItemId:
 *                         type: integer
 *                       productId:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       image:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       subtotal:
 *                         type: number
 *                 total:
 *                   type: number
 *                   example: 49.99
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Internal server error
 */
// VIEW CART
router.get('/cart', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find the user's cart
        const carts = await pool.query(
            'SELECT id FROM carts WHERE user_id = $1',
            [userId]
        );

        if (carts.rows.length === 0) {
            return res.status(200).json({
                items: [],
                total: 0
            });
        }

        const cartId = carts.rows[0].id;

        // Retrieve cart items and calculate subtotals
        const items = await pool.query(
            `SELECT
                cart_items.id AS "cartItemId",
                products.id AS "productId",
                products.name,
                products.price,
                products.image,
                cart_items.quantity,
                (products.price * cart_items.quantity) AS subtotal
             FROM cart_items
             JOIN products ON cart_items.product_id = products.id
             WHERE cart_items.cart_id = $1`,
            [cartId]
        );

        const total = items.rows.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );

        return res.status(200).json({
            items: items.rows,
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
