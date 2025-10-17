const express = require('express');
const socket = require('socket.io');
const fs = require('fs');

const app = express()
const server = app.listen('3000') //'80'

app.use(express.static('../'))

const io = socket(server);


io.on('connection', (socket) => {
    console.log(socket.id)
    
    socket.emit('connected', {
        //data
    })

    socket.on('loginRequest', (data) => {
        var users = JSON.parse(fs.readFileSync('../../data/users.json', 'utf8'))
        if(!users[data.username]){
            socket.emit('userDoesntExist', {
                username: data.username
            })
        }else{
            if(data.password == users[data.username].password){
                socket.emit('loginSuccess', {
                    username: data.username,
                    password: data.password,
                    token: users[data.username].token
                })
            }else{
                socket.emit('loginFailed')
            }
        }
    })
    
    socket.on('disconnect', () => {
      
    })
})
