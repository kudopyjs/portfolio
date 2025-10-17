const express = require('express');
const path = require('path')
const vhost = require('vhost')
const socket = require('socket.io');
const fs = require('fs');

const app = express()


/*
app.use(express.static(path.join(__dirname, '../auth'), {
  extensions: ['html']
}));
*/
const authApp = express();
authApp.use(express.static(path.join(__dirname, '../auth'), {
  extensions: ['html']
}));
authApp.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../auth/login.html'));
});

const mainApp = express();
mainApp.use(express.static(path.join(__dirname, '../kudopy'), {
  extensions: ['html']
}));

mainApp.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../kudopy/index.html'));
});

const chatApp = express();
chatApp.use(express.static(path.join(__dirname, '../chat'), {
  extensions: ['html']
}));

chatApp.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../chat/index.html'));
});

const snakeApp = express();
snakeApp.use(express.static(path.join(__dirname, '../snake'), {
  extensions: ['html']
}));

snakeApp.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../snake/index.html'));
});

app.use(vhost('snake.kudopy.xyz', snakeApp));
app.use(vhost('chat.kudopy.xyz', chatApp));
app.use(vhost('auth.kudopy.xyz', authApp));
app.use(vhost('kudopy.xyz', mainApp));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../kudopy/index.html'));
});


const server = app.listen('3000') //'3000'
const io = socket(server);


let typers = [];
var serverss = {};
var users = {};
var messages = {};
var messagess = []
var typerss = {
  "public": []
}
var messageID = {
  "public": 0
};

io.on('connection', (socket) => {
    //console.log(socket.id)
    
    socket.emit('connected', {
        //data
    })

    socket.on('signupRequest', (data) => {
        
        var users = JSON.parse(fs.readFileSync('../data/users.json', 'utf8'));
        if(!users[data.username.trim().toLowerCase()]){
            
            var lastToken = JSON.parse(fs.readFileSync('../data/token.json', 'utf8'))
            var tokens = JSON.parse(fs.readFileSync('../data/tokens.json', 'utf8'))
            var lastUid = JSON.parse(fs.readFileSync('../data/uid.json', 'utf8'))
            var uids = JSON.parse(fs.readFileSync('../data/uids.json', 'utf8'))
            lastToken.last += Math.round(Math.random() * 100);
            lastUid.last++;
            users[data.username.trim().toLowerCase()] = {
                password: data.password,
                id: lastUid.last,
                token: lastToken.last
            }
            tokens[lastToken.last] = {
                username: data.username.trim().toLowerCase(),
                id: lastUid.last,
                password: data.password
            }
            uids[lastUid.last] = {
                username: data.username.trim().toLowerCase(),
                messages: {}
            }
            

            
            fs.writeFileSync('../data/tokens.json', JSON.stringify(tokens), 'utf8')
            fs.writeFileSync('../data/token.json', JSON.stringify(lastToken), 'utf8')
            fs.writeFileSync('../data/users.json', JSON.stringify(users), 'utf8')
            fs.writeFileSync('../data/uids.json', JSON.stringify(uids), 'utf8')
            fs.writeFileSync('../data/uid.json', JSON.stringify(lastUid), 'utf8')
            socket.emit('signupSuccess', {
                uid: lastUid.last,
                token: lastToken.last
            })
        }else{
            socket.emit('userAlreadyExist', data.username.trim().toLowerCase())
        }
    })
    socket.on('loginRequest', (data) => {
        var users = JSON.parse(fs.readFileSync('../data/users.json', 'utf8'))
        if(!users[data.username.trim().toLowerCase()]){
            socket.emit('userDoesntExist', {
                username: data.username.trim().toLowerCase()
            })
        }else{
            //console.log(data.password, users[data.username].password);
            //console.log(data.password.length, users[data.username].password.length);
            if(data.password === users[data.username.trim().toLowerCase()].password){
                socket.emit('loginSuccess', {
                    uid: users[data.username.trim().toLowerCase()].id,
                    token: users[data.username.trim().toLowerCase()].token
                })
            }else{
                socket.emit('loginFailed')
            }
        }
    })

    socket.on('getUserInfo', (data) => {
        //console.log(data);
        var uids = JSON.parse(fs.readFileSync('../data/uids.json', 'utf8'))
        socket.emit('givenUserInfo', {
            username: uids[data.uid].username,
        })
    })

    //////////////////////////////////////////////////////////////////////////////
    //////////////////////////////////////////////////////////////////////////////
    //////////////////////////////////////////////////////////////////////////////
    /////////chat.kudopy.xyz
    //////////////////////////////////////////////////////////////////////////////
    //////////////////////////////////////////////////////////////////////////////
    //////////////////////////////////////////////////////////////////////////////
    //console.log(socket.id)
    //users.push(socket.id)
    var newdata = JSON.parse(fs.readFileSync('../data/servers.json', 'utf8'));
    //console.log(newdata["public"])
    socket.emit('connected', {
        //allusers: users,
        allmessages: newdata["public"],
        //usercount: userID,
    })
    

    socket.on('chat', data => {
        let nservers = JSON.parse(fs.readFileSync('../data/servers.json', 'utf8'));
        let nmessageID = JSON.parse(fs.readFileSync('../data/messageID.json', 'utf8'));
        let nusers = JSON.parse(fs.readFileSync('../data/users.json', 'utf8'));
        let ntokens = JSON.parse(fs.readFileSync('../data/tokens.json', 'utf8'));
        if(!(data.server in nmessageID)){
          nmessageID[data.server] = 0;
        }
        nmessageID[data.server]++;
        //console.log(nservers[data.server])
        if (!(nservers[data.server])) {
            nservers[data.server] = {};
        }
        if (nusers[data.sender].messageID == undefined) {
            nusers[data.sender].messageID = 0;
        }
        if (nusers[data.sender].messages == undefined) {
            nusers[data.sender].messages = {};
        }
        if (ntokens[nusers[data.sender].token].messages == undefined) {
            ntokens[nusers[data.sender].token].messages = {};
        }
        
        nusers[data.sender].messageID++;
        console.log(nusers[data.sender].messageID)
        nusers[data.sender].messages[nusers[data.sender].messageID] = {
            server: data.server,
            message: data.message,
            id: nmessageID[data.server]
        }
        ntokens[nusers[data.sender].token].messages[nusers[data.sender].messageID] = {
          server: data.server,
          message: data.message,
          id: nmessageID[data.server]
        }
        nservers[data.server][nmessageID[data.server]] = {
            message: data.message,
            server: data.server,
            user: data.sender,
            id: nmessageID[data.server]
            //id: serverss[data.server].length
        }
        fs.writeFileSync('../data/servers.json', JSON.stringify(nservers), 'utf8');
        fs.writeFileSync('../data/users.json', JSON.stringify(nusers), 'utf8');
        fs.writeFileSync('../data/messageID.json', JSON.stringify(nmessageID), 'utf8');
        fs.writeFileSync('../data/tokens.json', JSON.stringify(ntokens), 'utf8');
        io.sockets.emit('chat',  data)
        io.sockets.emit('typers', typers)
    })
    socket.on('typing', data => {
        if(!(data.server in typerss)){
          typerss[data.server] = [];
        }

        if(!(typerss[data.server].indexOf(data.user)>-1)){
          typerss[data.server].push(data.user)
        }

        //console.log(typerss[data.server])
        socket.broadcast.emit('typing', {
          server: data.server,
          users: typerss[data.server]
        })

    })
    socket.on('notTyping', data=> {
      if(!(data.server in typerss)){
        typerss[data.server] = [];
      }
      var index = typerss[data.server].indexOf(data.user)
      if(index > -1){
        typerss[data.server].splice(index, 1);
      }
      //console.log(typers)
      socket.broadcast.emit('notTyping', {
        server: data.server,
        users: typerss[data.server]
      })
    })
    socket.on('joinServer', data => {
      let nservers = JSON.parse(fs.readFileSync('../data/servers.json', 'utf8'));
      let nusers = JSON.parse(fs.readFileSync('../data/clients.json', 'utf8'));
      if(!(nservers[data.server])){
        nservers[data.server] = {};
      }
      socket.emit('joinServer', {
        messages: nservers[data.server],
      });
      fs.writeFileSync('../data/servers.json', JSON.stringify(nservers), 'utf8');
      //nusers[socket.id].server = data.server;
      fs.writeFileSync('../data/clients.json', JSON.stringify(nusers), 'utf8');
      //console.log(nusers)
    })
    socket.on('checkTypers', data => {
      if(!(data.server in typerss)){
        typerss[data.server] = [];
      }
      socket.emit('checkedTypers', {
        server: data.server,
        users: typerss[data.server]
      });
      //console.log(typerss)
    })
    socket.on('userJoined', data => {
      let nusers = JSON.parse(fs.readFileSync('../data/clients.json', 'utf8'));
      nusers[socket.id] = {
        server: data.server,
        user: data.user
      }
      fs.writeFileSync('../data/clients.json', JSON.stringify(nusers), 'utf8');
      //console.log(nusers)
      //console.log(socket.id)
    })
    socket.on('disconnect', () => {
      let nusers = JSON.parse(fs.readFileSync('../data/clients.json', 'utf8'));
      var u1 = nusers[socket.id];
      //console.log(u1)
      //console.log(socket.id)
      if(u1 == undefined) return;
      var index = typerss[u1.server].indexOf(u1.user)
      if(index > -1){
        typerss[u1.server].splice(index, 1);
      }
      socket.broadcast.emit('notTyping', {
        server: u1.server,
        users: typerss[u1.server]
      })
      //var index2 = users.indexOf(users[socket.id])
      //users.splice(index2, 1);
      delete nusers[socket.id];
      fs.writeFileSync('../data/clients.json', JSON.stringify(nusers), 'utf8');
      //console.log(nusers)
    })
})
