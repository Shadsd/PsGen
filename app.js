// Элементы
const passwordField = document.getElementById('password');
const copyBtn = document.getElementById('copyBtn');
const generateBtn = document.getElementById('generateBtn');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const includeUpper = document.getElementById('includeUpper');
const includeLower = document.getElementById('includeLower');
const includeDigits = document.getElementById('includeDigits');
const includeSymbols = document.getElementById('includeSymbols');

// Генерация пароля
function generatePassword() {
    const length = parseInt(lengthSlider.value);
    const upper = includeUpper.checked;
    const lower = includeLower.checked;
    const digits = includeDigits.checked;
    const symbols = includeSymbols.checked;

    if (!upper && !lower && !digits && !symbols) {
        includeDigits.checked = true;
        return generatePassword();
    }

    let charset = '';
    if (upper) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (lower) charset += 'abcdefghijkmnopqrstuvwxyz';
    if (digits) charset += '23456789';
    if (symbols) charset += '!@#$%^&*()_+';

    let password = '';
    const randomArray = new Uint32Array(length);
    crypto.getRandomValues(randomArray);
    for (let i = 0; i < length; i++) {
        password += charset[randomArray[i] % charset.length];
    }
    return password;
}

// Отправка уведомления в шторку
async function sendNotification(title, body) {
    if (!('Notification' in window)) return false;

    if (Notification.permission === 'default') {
        await Notification.requestPermission();
    }

    if (Notification.permission !== 'granted') return false;

    try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            const registration = await navigator.serviceWorker.ready;
            registration.showNotification(title, {
                body: body,
                icon: '/icon.png',
                badge: '/icon.png',
                vibrate: [200, 100, 200],
                silent: false
            });
        } else {
            new Notification(title, { body: body });
        }
        return true;
    } catch(e) {
        console.log('Notification error:', e);
        return false;
    }
}

// Генерация + уведомление
async function onGenerate() {
    const newPassword = generatePassword();
    passwordField.value = newPassword;
    if (navigator.vibrate) navigator.vibrate(100);
    await sendNotification('🔐 PassGen', `ПАРОЛЬ СГЕНЕРИРОВАН: ${newPassword}`);
}

// Копирование + уведомление
async function onCopy() {
    const password = passwordField.value;
    if (!password || password === 'Нажмите кнопку') {
        alert('Сначала сгенерируйте пароль');
        return;
    }
    try {
        await navigator.clipboard.writeText(password);
        if (navigator.vibrate) navigator.vibrate(50);
        await sendNotification('📋 PassGen', `ПАРОЛЬ СКОПИРОВАН: ${password}`);
    } catch(e) {
        passwordField.select();
        document.execCommand('copy');
        await sendNotification('📋 PassGen', `ПАРОЛЬ СКОПИРОВАН: ${password}`);
    }
}

// Обновление отображения длины
function updateLengthDisplay() {
    lengthValue.textContent = lengthSlider.value;
}

// Инициализация
function init() {
    passwordField.value = generatePassword();
    updateLengthDisplay();
}

// Обработчики
generateBtn.addEventListener('click', onGenerate);
copyBtn.addEventListener('click', onCopy);
lengthSlider.addEventListener('input', updateLengthDisplay);

init();