const bcrypt = require('bcryptjs');

async function generateHash() {
    const password = 'schizo1488'; // замените на ваш пароль
    const saltRounds = 10;
    
    try {
        const hash = await bcrypt.hash(password, saltRounds);
        console.log('═══════════════════════════════════════');
        console.log('Пароль:', password);
        console.log('Хеш:', hash);
        console.log('═══════════════════════════════════════');
        console.log('Скопируйте этот хеш в переменную ADMIN_PASSWORD_HASH в Netlify');
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

generateHash();