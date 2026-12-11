import express from 'express';
import pool from '../db.js'
import bcrypt from 'bcrypt';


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
            return res.status(409).json({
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

export default router;