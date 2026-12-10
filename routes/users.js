import express from 'express';
import pool from '../db.js'

const router = express.Router();

//All routes start with /users
router.get('/', (req, res, next)=>{
    res.send(users);
})

router.post('/', (req, res, next)=>{
    console.log('POST route reached');
    res.send('POST route reached')
})

export default router;