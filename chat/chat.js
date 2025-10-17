const socket = io.connect()//'http://xyz:3000'

const userbox = document.getElementById('user-box')
const sender = document.getElementById('sender');
const server = document.getElementById('server');
const message = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const senderSubmitBtn = document.getElementById('userBtn');
const serverSubmitBtn = document.getElementById('serverBtn');
const output = document.getElementById('output');
const feedback = document.getElementById('feedback');
var username = '';
var servername = 'public';

var messages = {}
var messagess = []
var id;
//❌
socket.on('connected', data => {
    messages = data.allmessages;
    var typingloop = setInterval(checkTyping, 1000);
    //var checkTypersLoop = setInterval(checkTypers, 2500);
    output.innerHTML = '';
    let k = 0;
    console.log(data)
    for(let i in data.allmessages){
        output.innerHTML += '<p><strong>' + data.allmessages[i].user + ': </strong>' + data.allmessages[i].message + '</p>';
        //messagess.push(data.allmessages[i].id)
        id = data.allmessages[i].id
    }
    socket.emit('checkTypers', {
      server: servername
    });
    const region = document.querySelector('.chat-window')
    region.scrollTop = region.scrollHeight
   //console.log(data);
})

serverSubmitBtn.addEventListener('click', () => {
    if(sender.value == '' || username == '') return;
    if (server.value == '' || servername == '') return;
    socket.emit('notTyping', {
      user: username,
      server: servername
    });
    servername = server.value;
    socket.emit('joinServer', {
        server: servername,
        user: sender.value
    });
});

socket.on('givenUserInfo', (data) => {
    console.log(data)
    sender.disabled = true;
    sender.value = data.username;
    username = data.username;
    
})

senderSubmitBtn.addEventListener('click', () => {
  //socket.disconnect();
  
});

function usrBtnClick(){
  if(!getCookie('token') == null){
    location.href = "http://auth.kudopy.xyz/login"
  }else{
    location.href = "http://auth.kudopy.xyz/logout"
  }
}

window.onload = function() {
    var cookie = getCookie('uid');
    if(cookie == null) {
      userbox.innerHTML = '<button id="userBtn" onclick="usrBtnClick();">Giriş Yap / Hesap Oluştur</button>'
      return;
    }else{
      document.getElementById('userBtn').style.width = "60px"
      document.getElementById('userBtn').innerHTML = "❌"
    }
    console.log(cookie);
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

submitBtn.addEventListener('click', () => {
    sendMessage();
})

function sendMessage(){
    if(sender.value == '' || username == '') return;
    if(message.value == '') return;
    socket.emit('notTyping', {
      user: username,
      server: servername
    });
    socket.emit('chat', {
        message: message.value,
        sender: username,
        server: servername
    })

    message.value = '';
}

var checkTyping = function() {
  if(message.value == '' && sender.value != '' && username != ''){
    socket.emit('notTyping', {
      user: username,
      server: servername
    });
    //console.log("hahaezik")
  }
}
/*
var checkTypers = function(){
  socket.emit('checkTypers', {
    server: servername
  });
}*/

socket.on('chat', data => {
  if(data.server != servername) return;
  //console.log(data);
  output.innerHTML += '<p><strong>' + data.sender + ': </strong>' + data.message + '</p>'
  socket.emit('checkTypers', {
    server: servername
  });
  const region = document.querySelector('.chat-window')
  region.scrollTop = region.scrollHeight

})

socket.on('joinServer', data => {
  output.innerHTML = '';
  feedback.innerHTML = '';
  //console.log(servername);
  //console.log(data.messages);
  for(let i in data.messages){
      output.innerHTML += '<p><strong>' + data.messages[i].user + ': </strong>' + data.messages[i].message + '</p>';
      //messagess.push(data.allmessages[i].id)
      id = data.messages[i].id
  }
  socket.emit('checkTypers', {
    server: servername
  });

  if(message.value != ''){
    socket.emit('typing', {
      user: username,
      server: servername
    })
  }
  const region = document.querySelector('.chat-window')
  region.scrollTop = region.scrollHeight

  //output.innerHTML += '<p><em>' + data.user + ' ' + data.server + ' sunucusuna katıldı.</em></p>'
})

server.addEventListener('keypress', (e) => {
  if(e.keyCode == 13){
    sendMessage();
  }
})

sender.addEventListener('keypress', (e) => {
  if(e.keyCode == 13){
    if(sender.value == '') return;
    username = sender.value;
    socket.emit('userJoined', {
      user: username,
      server: servername
    })
    sender.disabled = true;
    senderSubmitBtn.disabled = true;
  }
})

message.addEventListener('keypress', (e) => {
  if(message.value == '') return;
  if(sender.value == '' || username == '') return;
  if(e.keyCode == 13){
    if(sender.value == '' || username == '') return;
    socket.emit('notTyping', {
      user: username,
      server: servername
    });
    socket.emit('chat', {
      message: message.value,
      sender: username,
      server: servername,
      allmessages: messages
    })

    message.value = '';
  }else{
    socket.emit('typing', {
      user: username,
      server: servername
    })
  }
})

socket.on('typing', data => {
  if(data.server != servername) return;
  //console.log(data)
  var tempArray = data.users;

  if(tempArray.length>0){
    feedback.innerHTML = '';
    if(tempArray.indexOf(username)>-1){
      tempArray.splice(tempArray.indexOf(username), 1)
    }
    //console.log(tempArray)
    if(tempArray.length>0){
      feedback.innerHTML = '<p>' + tempArray  + ' yazıyor..</p>'
    }
  }
})

socket.on('notTyping', data => {
  if(data.server != servername) return;
  //console.log(data)
  var tempArray = data.users;

  if(tempArray.length > 0){
    feedback.innerHTML = '';
    if(tempArray.indexOf(username)>-1){
      tempArray.splice(tempArray.indexOf(username), 1)
    }
    //console.log(tempArray)
    if(tempArray.length>0){
      feedback.innerHTML = '<p>' + tempArray  + ' yazıyor..</p>'
    }
  }else{
    feedback.innerHTML = '';
  }
})

socket.on('typers', data => {
  if(data.server != servername) return;
  //console.log(data)
  var tempArray = data.users;

  if(tempArray.length > 0){
    feedback.innerHTML = '';
    if(tempArray.indexOf(username)>-1){
      tempArray.splice(tempArray.indexOf(username), 1)
    }
    //console.log(tempArray)
    if(tempArray.length>0){
      feedback.innerHTML = '<p>' + tempArray  + ' yazıyor..</p>'
    }
  }else{
    feedback.innerHTML = '';
  }
})

socket.on('checkedTypers', data => {
  if(data.server != servername) return;
  //console.log(data)
  var tempArray = data.users;

  if(tempArray.length > 0){
    feedback.innerHTML = '';
    if(tempArray.indexOf(username)>-1){
      tempArray.splice(tempArray.indexOf(username), 1)
    }
    //console.log(tempArray)
    if(tempArray.length>0){
      feedback.innerHTML = '<p>' + tempArray  + ' yazıyor..</p>'
    }
  }else{
    feedback.innerHTML = '';
  }
})