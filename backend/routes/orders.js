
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
            `SELECT id, "totalAmount", status, "createdAt"
            FROM orders
            WHERE id = $1 AND "userId" = $2`,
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
                oi."productId" AS product_id,
                oi."productName" AS name,
                p.image,
                oi.quantity,
                oi."unitPrice" AS price,
                oi."totalPrice" AS subtotal
            FROM "orderItems" oi
            LEFT JOIN products p ON oi."productId" = p.id
            WHERE oi."orderId" = $1`,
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
            `SELECT id, "totalAmount", status, "createdAt"
            FROM orders
            WHERE "userId" = $1
            ORDER BY "createdAt" DESC`,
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


/**
 * @openapi
 * /orders/checkout:
 *   post:
 *     summary: Place a new order
 *     description: Creates an order for the authenticated user, including delivery details and purchased products. Product prices are retrieved from the database.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - deliveryAddress
 *               - deliveryCity
 *               - deliveryPostcode
 *               - deliveryPhone
 *             properties:
 *               items:
 *                 type: array
 *                 description: Products included in the order.
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: integer
 *                       example: 1
 *                     quantity:
 *                       type: integer
 *                       example: 2
 *               deliveryAddress:
 *                 type: string
 *                 example: 10 Example Street
 *               deliveryCity:
 *                 type: string
 *                 example: Chippenham
 *               deliveryPostcode:
 *                 type: string
 *                 example: SN15 1AA
 *               deliveryPhone:
 *                 type: string
 *                 example: "07123456789"
 *     responses:
 *       201:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order placed successfully
 *                 order:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 5
 *                     totalAmount:
 *                       type: number
 *                       example: 15.50
 *       400:
 *         description: Missing or invalid checkout details
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Unable to place order
 */
console.log('Checkout route registered');
// CHECKOUT - PLACE AN ORDER
router.post('/checkout', authenticateToken, async (req, res) => {
    console.log('Checkout endpoint reached');
    const {
        items,
        deliveryAddress,
        deliveryCity,
        deliveryPostcode,
        deliveryPhone
    } = req.body;

    if (
        !Array.isArray(items) ||
        items.length === 0 ||
        !deliveryAddress ||
        !deliveryCity ||
        !deliveryPostcode ||
        !deliveryPhone
    ) {
        return res.status(400).json({
            message: 'Please provide all checkout details'
        });
    }

    let client;

    try {
        client = await pool.connect();

        // Get the logged-in user's ID from their JWT
        const userId = req.user.userId;

        let totalAmount = 0;
        const orderItems = [];

        // Retrieve product prices from PostgreSQL
        for (const item of items) {
            const productResult = await client.query(
                'SELECT id, name, price FROM products WHERE id = $1',
                [item.productId]
            );

            if (productResult.rows.length === 0) {
                throw new Error('Product not found');
            }

            const product = productResult.rows[0];
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                throw new Error('Invalid product quantity');
            }

            const unitPrice = Number(product.price);
            const totalPrice = unitPrice * quantity;

            totalAmount += totalPrice;

            orderItems.push({
                productId: product.id,
                productName: product.name,
                quantity,
                unitPrice,
                totalPrice
            });
        }

        // Save the order
        const newOrder = await client.query(
            `INSERT INTO orders
            ("userId", "totalAmount", "deliveryAddress",
             "deliveryCity", "deliveryPostcode", "deliveryPhone",
             status, "createdAt")
            VALUES ($1, $2, $3, $4, $5, $6, 'Pending', CURRENT_TIMESTAMP)
            RETURNING id, "totalAmount"`,
            [
                userId,
                totalAmount,
                deliveryAddress,
                deliveryCity,
                deliveryPostcode,
                deliveryPhone
            ]
        );

        const orderId = newOrder.rows[0].id;

        // Save each product in the order
        for (const item of orderItems) {
            await client.query(
                `INSERT INTO "orderItems"
                ("quantity", "totalPrice", "productId",
                 "orderId", "productName", "unitPrice")
                VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                    item.quantity,
                    item.totalPrice,
                    item.productId,
                    orderId,
                    item.productName,
                    item.unitPrice
                ]
            );
        }

        await client.query('COMMIT');

        return res.status(201).json({
            message: 'Order placed successfully',
            order: newOrder.rows[0]
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Checkout error:', error);

        return res.status(500).json({
            message: 'Unable to place order'
        });

    } finally {
        if (client) {
        client.release();
    }
    }
});

export default router;
