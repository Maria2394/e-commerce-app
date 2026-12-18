
import 'dotenv/config';

import express from 'express';
import swaggerUI from 'swagger-ui-express';
import swaggerSpec from './backend/swagger.js';

import usersRoutes from './backend/routes/users.js';
import authRoutes from './backend/routes/auth.js';
import productsRoutes from './backend/routes/products.js';
import cartsRoutes from './backend/routes/carts.js';
import checkoutsRoutes from './backend/routes/checkouts.js';
import ordersRoutes from './backend/routes/orders.js';

import cors from 'cors';
import pool from './backend/middleware/db.js';
import session from 'express-session';
import passport from './config/passport.js';

const app = express();
const port = process.env.PORT || 5000;

// Check database connection
try {
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected:', result.rows[0]);
} catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
}

// Middleware
app.use(express.json());

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

// Session configuration for Passport OAuth
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 5 * 60 * 1000
        }
    })
);

// Initialize Passport
app.use(passport.initialize());

// Swagger documentation
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));

// Routes
app.use('/users', usersRoutes);
app.use('/users', authRoutes);
app.use('/products', productsRoutes);
app.use('/carts', cartsRoutes);
app.use('/checkouts', checkoutsRoutes);
app.use('/orders', ordersRoutes);

// Homepage
app.get('/', (req, res) => {
    res.send('Hello from homepage');
});

// Start server
app.listen(port, () => {
    console.log(`Server running on: http://localhost:${port}`);
});
