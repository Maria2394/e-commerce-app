import express from 'express';
import pool from '../middleware/db.js'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import authenticateToken from '../middleware/authenticateToken.js';
import passport from '../config/passport.js';

const router = express.Router();

//All routes start with /users

/**
 * @openapi
 * /users/auth/google:
 *   get:
 *     summary: Login with Google
 *     description: Redirects the user to Google to authenticate.
 *     tags:
 *       - Authentication
 *     responses:
 *       302:
 *         description: Redirect to Google authentication.
 *       500:
 *         description: Authentication configuration error.
 */
router.get(
    '/auth/google',
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })
);

/**
 * @openapi
 * /users/auth/google/callback:
 *   get:
 *     summary: Google authentication callback
 *     description: Handles Google's OAuth response and returns a JWT after successful authentication.
 *     tags:
 *       - Authentication
 *     parameters:
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *         description: OAuth authorization code.
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: OAuth state parameter.
 *     responses:
 *       200:
 *         description: Google login successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Google login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       302:
 *         description: Authentication failed; redirects to login.
 *       500:
 *         description: Internal server error.
 */
router.get(
    '/auth/google/callback',
    passport.authenticate('google', {
        session: false,
        failureRedirect: 'http://localhost:5173/login'
    }),
    (req, res) => {
        try {
            const token = jwt.sign(
                { userId: req.user.id },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            return res.status(200).json({
                message: 'Google login successful',
                token
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: 'Internal server error'
            });
        }
    }
);

/**
 * @openapi
 * /users/auth/facebook:
 *   get:
 *     summary: Login with Facebook
 *     description: Redirects the user to Facebook to authenticate.
 *     tags:
 *       - Authentication
 *     responses:
 *       302:
 *         description: Redirect to Facebook authentication.
 *       500:
 *         description: Authentication configuration error.
 */
router.get(
    '/auth/facebook',
    passport.authenticate('facebook', {
        scope: ['email']
    })
);

/**
 * @openapi
 * /users/auth/facebook/callback:
 *   get:
 *     summary: Facebook authentication callback
 *     description: Handles Facebook's OAuth response and returns a JWT after successful authentication.
 *     tags:
 *       - Authentication
 *     parameters:
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *         description: OAuth authorization code.
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: OAuth state parameter.
 *     responses:
 *       200:
 *         description: Facebook login successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Facebook login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       302:
 *         description: Authentication failed; redirects to login.
 *       500:
 *         description: Internal server error.
 */
router.get(
    '/auth/facebook/callback',
    passport.authenticate('facebook', {
        session: false,
        failureRedirect: 'http://localhost:5173/login'
    }),
    (req, res) => {
        try {
            const token = jwt.sign(
                { userId: req.user.id },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            return res.status(200).json({
                message: 'Facebook login successful',
                token
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: 'Internal server error'
            });
        }
    }
);

/**
 * @openapi
 * /users/userRegistration:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account and securely hashes their password.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - username
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Smith
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com *               
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123!
 *     responses:
 *       201:
 *         description: User registered successfully
 *       404:
 *         description: Email already registered
 *       500:
 *         description: Internal server error
 */
router.post('/userRegistration', async (req, res)=>{
   try {
    const {name, email, password} = req.body;

    //Check if email already exists
    const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

         if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: 'Email already registered'
            })
          } else{
            //To make sure the passwords are hashed when stored in the API
            const hashedPassword = await bcrypt.hash(password, 12);
            const newUser = await pool.query(
                'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, email',
            [name, email, hashedPassword]
            )
            //Generate JWT token to login automatically after registering
            const token = jwt.sign(
            { userId: newUser.rows[0].id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
            return res.status(201).json({
            message: 'Registered successfully',
            token: token,
            user: newUser.rows[0]
        });
        };
    
        
   } catch (err){
        console.log(err);
        return res.status(500).json({
                message: 'Internal server error'
        })
   }
});

/**
 * @openapi
 * /users/login:
 *   post:
 *     summary: Login user
 *     description: Authenticates a user and returns a JWT token.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       401:
 *         description: Incorrect password
 *       404:
 *         description: Email not registered
 *       500:
 *         description: Internal server error
 */
router.post('/login', async (req, res)=>{
    try{
        //Get email and password from request body
        const { email, password } = req.body;
        //Check if user exists
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );
        if (existingUser.rows.length === 0) {
            return res.status(404).json({
                message: 'Email not registered'
            })
          }
        //Retrieve user's hashed password
          const hashedPassword = existingUser.rows[0].password;

        //Compare entered password with stored hashed password
          const checkPassword = await bcrypt.compare(
            password,
            hashedPassword
        );
        //Check if password is correct
          if (!checkPassword) {
            return res.status(401).json({
                message: 'Incorrect password'
            });
        }
        //If user exists and password is correct, assign a JWT
          const token = jwt.sign(
            { userId: existingUser.rows[0].id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token: token
        });
    }catch (err){
        return res.status(500).json({
                message: err.message,
                
        })
    }
})

/**
 * @openapi
 * /users/me:
 *   get:
 *     summary: View personal information
 *     description: Retrieves the authenticated user's personal information.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User information retrieved successfully
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: John Smith
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get('/me', authenticateToken, async (req, res)=>{
    try {
        // Retrieve user ID from verified JWT
        const userId = req.user.userId;

        // Find user in database
        const user = await pool.query(
            `SELECT id, name, email
             FROM users
             WHERE id = $1`,
            [userId]
        );

        // Check if user exists
        if (user.rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Return personal information
        return res.status(200).json({
            message: 'User information retrieved successfully',
            user: user.rows[0]
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
});

/**
 * @openapi
 * /users/me/email:
 *   patch:
 *     summary: Change email address
 *     description: Updates the authenticated user's email address.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: newemail@example.com
 *     responses:
 *       200:
 *         description: Email updated successfully
 *       400:
 *         description: New email address not provided
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 *       409:
 *         description: Email address already in use
 *       500:
 *         description: Internal server error
 */
//Change email
router.patch('/me/email', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Please provide a new email address'
            });
        }

        const updatedUser = await pool.query(
            `UPDATE users
             SET email = $1
             WHERE id = $2
             RETURNING id, name, email`,
            [email, userId]
        );

        if (updatedUser.rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            message: 'Email updated successfully',
            user: updatedUser.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This email address is already in use'
            });
        }

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
});

/**
 * @openapi
 * /users/me/name:
 *   patch:
 *     summary: Change user's name
 *     description: Updates the authenticated user's name.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Smith
 *     responses:
 *       200:
 *         description: Name updated successfully
 *       400:
 *         description: New name not provided
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
//Change name
router.patch('/me/name', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({
                message: 'Please provide a new name'
            });
        }

        const updatedUser = await pool.query(
            `UPDATE users
             SET name = $1
             WHERE id = $2
             RETURNING id, name, email`,
            [name, userId]
        );

        if (updatedUser.rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            message: 'Name updated successfully',
            user: updatedUser.rows[0]
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
});
/**
 * @openapi
 * /users/logout:
 *   post:
 *     summary: Logout user
 *     description: Logs out the user by removing their authentication token on the client.
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: Successfully logged out.
 */
router.post('/logout', (req, res) => {
    return res.status(200).json({
        message: 'Successfully logged out'
    });
});
export default router;