import express from 'express';
import pool from '../db.js'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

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
            process.env.DB_SECRET,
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

export default router;