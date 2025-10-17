const socket = io.connect()//'http://localhost:3000'
const authButtons = document.getElementById('auth-buttons');

window.onload = function() {
    var cookie = getCookie('uid');
    if(cookie == null) return;
    //console.log(cookie);
    socket.emit('getUserInfo', {
        uid: cookie
    })
}

function getCookie(name){
    const cDecoded = decodeURIComponent(document.cookie);
    const cArray = cDecoded.split("; ");
    let result = null;
    
    cArray.forEach(element => {
        if(element.indexOf(name) == 0){
            result = element.substring(name.length + 1)
        }
    })
    return result;
}

socket.on('givenUserInfo', (data) => {
    authButtons.innerHTML = '<a class="btn btn-outline">' + data.username + '</a>';
    authButtons.innerHTML += '<a href="http://auth.kudopy.xyz/logout" class="btn">Çıkış Yap</a>'
})

// logout
//document.cookie = "userToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";