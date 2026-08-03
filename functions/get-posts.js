const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;

// ОТЛАДКА: выводим информацию о переменной
console.log('=== ОТЛАДКА get-posts ===');
console.log('uri значение:', uri);
console.log('uri тип:', typeof uri);
console.log('uri длина:', uri ? uri.length : 'нет значения');
if (uri) {
  console.log('uri первые 10 символов:', uri.substring(0, 10));
  console.log('uri содержит @:', uri.includes('@'));
  console.log('uri содержит admin:', uri.includes('admin'));
}

exports.handler = async function(event, context) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
  };

  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  // Проверка наличия uri
  if (!uri) {
    console.error('MONGODB_URI не определена!');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Database connection string not configured' })
    };
  }

  const client = new MongoClient(uri);
  
  try {
    console.log('Попытка подключения к MongoDB...');
    await client.connect();
    console.log('Подключение успешно!');
    
    const database = client.db('goose_schizo');
    const collection = database.collection('posts');
    
    const posts = await collection.find({}).sort({ timestamp: -1 }).toArray();
    console.log(`Найдено постов: ${posts.length}`);
    
    return {
      statusCode: 200,
      headers: {
        ...headers,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(posts)
    };
  } catch (error) {
    console.error('Ошибка подключения или запроса:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  } finally {
    if (client) {
      await client.close();
      console.log('Соединение закрыто');
    }
  }
};