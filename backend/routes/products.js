import express from 'express';
import pool from '../middleware/db.js';

const router = express.Router();
/**
 * @openapi
 * /products:
 *   get:
 *     summary: Retrieve all products
 *     description: Returns all products ordered by their ID in ascending order.
 *     tags:
 *       - Products
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       category_id:
 *                         type: integer
 *       500:
 *         description: Internal server error
 */
//See all products
router.get('/', async (req, res)=>{
     try {
        const products = await pool.query(
            'SELECT * FROM products ORDER BY id ASC'
        );

        return res.status(200).json({
            products: products.rows
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});
/**
 * @openapi
 * /products/category/{categoryId}:
 *   get:
 *     summary: Retrieve products by category
 *     description: Returns all products belonging to a specific category.
 *     tags:
 *       - Products
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         description: ID of the category
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       category_id:
 *                         type: integer
 *       500:
 *         description: Internal server error
 */
//See products from a specific category
router.get('/category/:categoryId', async (req, res) => {
    try {
        const { categoryId } = req.params;

        const products = await pool.query(
            'SELECT * FROM products WHERE category_id = $1',
            [categoryId]
        );

        return res.status(200).json({
            products: products.rows
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});
/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Retrieve a single product
 *     description: Returns a product using its ID.
 *     tags:
 *       - Products
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the product
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     price:
 *                       type: number
 *                     category_id:
 *                       type: integer
 *       404:
 *         description: Product not found
 *       500:
 *         description: Internal server error
 */
//Retrieve a single product
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const product = await pool.query(
            'SELECT * FROM products WHERE id = $1',
            [id]
        );

        if (product.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            product: product.rows[0]
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});



export default router