const socket = io.connect()//'http://xyz:3000'
const username = document.getElementById('username');
const password = document.getElementById('password');
const button = document.getElementById('signup');
const uyari = document.getElementById('uyari');

button.addEventListener('click', () => {
    var pw = password.value;
    var user = username.value;
    uyari.innerHTML = ''
    
    if(user.length < 3) {
        uyari.style.visibility = 'visible';
        uyari.innerHTML = '<p>Kullanıcı adı en az 3 karakter olmalıdır.</p>'
        username.focus();
        return;
    };
    if(pw.length < 6) {
        uyari.style.visibility = 'visible';
        uyari.innerHTML = '<p>Şifre en az 6 karakter olmalıdır.</p>'
        password.focus();
        return;
    };
    uyari.style.visibility = 'hidden';
    password.disabled = true;
    username.disabled = true;
    socket.emit('loginRequest', {
        username: user,
        password: pw
    })
})

socket.on('userAlreadyExist', (data) => {
    password.disabled = false;
    username.disabled = false;
    uyari.style.visibility = 'visible';
    uyari.innerHTML = '<p>Bu kullanıcı adı zaten alınmış, lütfen yeni bir kullanıcı adı seçin.</p>'
    username.focus();
})

socket.on('loginSuccess', (data) => {
    document.cookie = "token=" + data.token + "; domain=.kudopy.xyz; path=/";
    document.cookie = "uid=" + data.uid + "; domain=.kudopy.xyz; path=/";
    location.href = "http://kudopy.xyz"
})

socket.on('loginFailed', (data) => {
    uyari.style.visibility = 'visible';
    uyari.innerHTML = '<p>Bu şifre sistemimizdeki şifre ile eşleşmiyor, lütfen tekrar deneyin.</p>';
    password.disabled = false;
    username.disabled = false;
    password.focus();
})