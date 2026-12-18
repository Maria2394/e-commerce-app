import 'dotenv/config';

import express from 'express';
import swaggerUI from 'swagger-ui-express';
import swaggerSpec from './backend/swagger.js';
import usersRoutes from './backend/routes/users.js';
import productsRoutes from './backend/routes/products.js';
import cartsRoutes from './backend/routes/carts.js';
import checkoutsRoutes from './backend/routes/checkouts.js';
import ordersRoutes from './backend/routes/orders.js';
import cors from "cors";
import pool from './backend/middleware/db.js';


const app = express();
const port = process.env.PORT || 5000;

try {
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected:', result.rows[0]);
} catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
}

app.use(express.json());
app.use(cors());
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));

//Routes
app.use('/users', usersRoutes);

app.use('/products', productsRoutes);

app.use('/carts', cartsRoutes);

app.use('/checkouts', checkoutsRoutes);

app.use('/oders', ordersRoutes);

app.get('/', (req, res, next) =>{
    res.send('Hello from homepage')
});




//Server running
app.listen(port, ()=> console.log(`Server running on port: http://localhost:${port}`));