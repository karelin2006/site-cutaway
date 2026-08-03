// functions/login.js

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH; 

const ADMIN_USERNAME = 'гусь'; 

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const { username, password } = JSON.parse(event.body);

        if (username !== ADMIN_USERNAME) {
            return { statusCode: 401, headers, body: JSON.stringify({ error: 'Неверный логин или пароль' }) };
        }

        // Сравнение пароля с ХЕШЕМ
        const isMatch = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
        
        if (!isMatch) {
            return { statusCode: 401, headers, body: JSON.stringify({ error: 'Неверный логин или пароль' }) };
        }

        // Генерация JWT-токена
        const token = jwt.sign({ username: ADMIN_USERNAME, role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });

        return {
            statusCode: 200,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                success: true, 
                token: token, 
                message: 'Авторизация прошла успешно' 
            })
        };

    } catch (error) {
        console.error('Ошибка авторизации:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Внутренняя ошибка сервера' }),
        };
    }
};