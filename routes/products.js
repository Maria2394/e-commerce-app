import express from 'express';
import pool from '../middleware/db.js';

const router = express.Router();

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