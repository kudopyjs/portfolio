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

    socket.on('signupRequest', (data) => {
        var users = JSON.parse(fs.readFileSync('../../data/users.json', 'utf8'))
        if(!users[data.username]){
            var lastToken = JSON.parse(fs.readFileSync('../../data/token.json', 'utf8'))
            var tokens = JSON.parse(fs.readFileSync('../../data/tokens.json', 'utf8'))
            lastToken.last++;
            users[data.username] = {
                password: data.password,
                token: lastToken.last
            }
            tokens[lastToken.last] = {
                username: data.username,
                password: data.password
            }
            
            
            fs.writeFileSync('../../data/tokens.json', JSON.stringify(tokens), 'utf8')
            fs.writeFileSync('../../data/token.json', JSON.stringify(lastToken), 'utf8')
            fs.writeFileSync('../../data/users.json', JSON.stringify(users), 'utf8')
            socket.emit('success', {
                username: data.username,
                password: data.password,
                token: lastToken.last
            })
        }else{
            socket.emit('userAlreadyExist', data.username)

        }
    })
    
    socket.on('disconnect', () => {
      
    })
})
