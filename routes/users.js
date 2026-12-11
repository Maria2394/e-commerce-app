import express from 'express';
import pool from '../middleware/db.js'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import authenticateToken from '../middleware/authenticateToken.js';

const router = express.Router();

//All routes start with /users

router.post('/userRegistration', async (req, res)=>{
   try {
    const {name, email, username, password} = req.body;

    //Check if email already exists
    const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

         if (existingUser.rows.length > 0) {
            return res.status(404).json({
                message: 'Email already registered'
            })
          } else{
            //To make sure the passwords are hashed when stored in the API
            const hashedPassword = await bcrypt.hash(password, 12);
            const newUser = await pool.query(
                'INSERT INTO users (name, email, username, password) VALUES ($1, $2, $3, $4) RETURNING id, email',
            [name, email, username, hashedPassword]
            )
            return res.status(201).json({message: 'Registered successfully'})
        };
    
        
   } catch (err){
        console.log(err);
        return res.status(500).json({
                message: 'Internal server error'
        })
   }
});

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
//View personal information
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
export default router;