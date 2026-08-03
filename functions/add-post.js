// functions/add-post.js (Обновленная версия)

const { MongoClient } = require('mongodb');
const jwt = require('jsonwebtoken'); // <-- НОВЫЙ
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET; // <-- НОВЫЙ

exports.handler = async function(event, context) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  // БЕЗОПАСНАЯ ПРОВЕРКА АВТОРИЗАЦИИ (JWT)
  const authHeader = event.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Токен авторизации отсутствует' }) };
  }

  const token = authHeader.split(' ')[1];
  
  try {
      jwt.verify(token, JWT_SECRET); 
  } catch (err) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Токен недействителен или просрочен.' }) };
  }
  // КОНЕЦ ПРОВЕРКИ

  const client = new MongoClient(uri);
  
  try {
    const postData = JSON.parse(event.body);
    
    if (!postData.date || !postData.content) {
      return {
        statusCode: 400, headers, body: JSON.stringify({ error: 'Date and content are required' })
      };
    }

    await client.connect();
    const database = client.db('goose_schizo');
    const collection = database.collection('posts');
    
    const newPost = {
      date: postData.date,
      content: postData.content,
      image: postData.image || '',
      timestamp: postData.timestamp || new Date().getTime(),
      author: postData.author || 'гусь'
    };
    
    await collection.insertOne(newPost);
    
    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true, message: 'Post added successfully' })
    };
    
  } catch (error) {
    console.error('Database error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error' })
    };
  } finally {
    if (client) client.close();
  }
};