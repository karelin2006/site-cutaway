// functions/delete-post.js

const { MongoClient, ObjectId } = require('mongodb');
const jwt = require('jsonwebtoken'); // <-- Добавлено
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET; // <-- Используем JWT_SECRET

exports.handler = async function(event, context) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'DELETE') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  // НОВАЯ БЕЗОПАСНАЯ ПРОВЕРКА АВТОРИЗАЦИИ (JWT)
  const authHeader = event.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Токен авторизации отсутствует' }) };
  }

  const token = authHeader.split(' ')[1];
  
  try {
      // Проверка и расшифровка токена
      jwt.verify(token, JWT_SECRET); 
  } catch (err) {
      // Ошибка, если токен просрочен, неверный или изменен
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Токен недействителен или просрочен.' }) };
  }
  // КОНЕЦ НОВОЙ БЕЗОПАСНОЙ ПРОВЕРКИ

  const client = new MongoClient(uri);
  
  try {
    const { id } = JSON.parse(event.body);
    
    if (!id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Post ID is required' })
      };
    }

    await client.connect();
    const database = client.db('goose_schizo');
    const collection = database.collection('posts');
    
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Post not found' })
        };
    }
    
    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true, message: 'Post deleted successfully' })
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