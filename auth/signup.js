const socket = io.connect()//'http://xyz:3000'
const username = document.getElementById('username');
const password = document.getElementById('password');
const button = document.getElementById('signup');
const uyari = document.getElementById('uyari');


button.addEventListener('click', () => {
    var pw = password.value;
    var user = username.value;
    uyari.innerHTML = ''
    uyari.style.visibility = 'hidden';
    
    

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
    if(!isValidUsername(user)){
        uyari.style.visibility = 'visible';
        uyari.innerHTML = '<p>Kullanıcı adında yasaklı karakter kullanıldı.</p>'
        username.focus();
        return;
    }
    if(user.toLowerCase().includes("kudo") || user.toLowerCase().includes("kud0")){
        uyari.style.visibility = 'visible';
        uyari.innerHTML = '<p>Kullanıcı adında "kudo" bulunamaz.</p>'
        username.focus();
        return;
    }
    uyari.style.visibility = 'hidden';
    password.disabled = true;
    username.disabled = true;
    socket.emit('signupRequest', {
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

socket.on('signupSuccess', (data) => {
    document.cookie = "token=" + data.token + "; domain=.kudopy.xyz; path=/";
    document.cookie = "uid=" + data.uid + "; domain=.kudopy.xyz; path=/";
    console.log(document.cookie)
    location.href = "http://kudopy.xyz"
})

function isValidUsername(username) {
    if (!username) return false;
    const regex = /^[a-zA-Z0-9._-]+$/;
    return regex.test(username);
}