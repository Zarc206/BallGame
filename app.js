const express = require('express');
const app = express();

const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server);


const port = 3000;

app.use(express.static('public'));

app.get('/', (req,res) => {
    res.sendFile(__direname + "/index.html");
})



var layers = [[],[],[],[],[],[],[],[],[]];
var players = []

class Drawing{
    constructor(x,y,w,h,img,layer){
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.img = img;
        this.layer = layer;
        layers[layer].push(this);
        this.components = [];
        this.effects = [];
        this.rotate = 0;
        this.unbound = false;
    }
}
class Player{
    constructor(x,y,id){
        this.direction = 0;
        this.x = x; 
        this.y = y;
        this.w = 30;
        this.h = 30;
        this.iFrames = 0;
        this.img = 0;
        this.id = id;
        this.layer = 6;
        this.effects = [];
        this.rotate = 0;
        players.push(this);
    }
}

let platformSize = 20

for(let i = 0; i < platformSize ; i++){
    let brick = new Drawing(i * 50 - (50 * platformSize/2) + 50 * 7,800,50,50,1,6);
    if((i == 0) || (i == platformSize - 1)){
        for(let ii = 0; ii < 10; ii++){
            brick = new Drawing(i * 50 - (50 * platformSize/2) + 50 * 7,800 -50 * ii,50,50,1,6);
        }
    }
}






io.on('connection', (socket) => {
    console.log("a user connected");
    let p = new Player(400,400,socket.id)

    socket.on('disconnect',(reason) =>{
        for(let i = 0; i < players.length; i++){
            if(players[i].id == socket.id){
                players.splice(i,1);
            }
        }
    })

    
    socket.on('pushItem',(item) =>{
        layers[item.layer].push(item);
        console.log(item);
        io.emit('newDrawings',(layers))
    })
    socket.on('start',() =>{
        io.emit('newDrawings',(layers))
        io.emit('newPlayers',(players))

    })
    socket.on('updatePlayer',(player) =>{
        for(let i = 0; i<players.length; i++){
            if(players[i].id == socket.id){
                players[i].x = player.x;
                players[i].y = player.y;
                players[i].rotate = player.rotate;
                players[i].effects = player.effects;
                if(players[i].iFrames > 0){
                    players[i].iFrames--;
                }
                for(let ii = 0; ii < players.length; ii++){
                    for(let iii = 0; iii < players[ii].effects.length; iii++){
                        if(isColideEffect(players[ii].effects[iii],players[i]) && (players[i].iFrames == 0)){
                            socket.emit('applyAttack',([players[ii].effects[iii].direction,players[ii].effects[iii].force,5]))
                            players[i].iFrames = 10;
                        }
                    }
                }
            }
        }
        io.emit('newPlayers',(players))
    })
    socket.on('playerLose',() =>{
        for(let i = 0; i<players.length; i++){
            if(players[i].id == socket.id){
                players.splice(i,1);
                io.emit('newPlayers',(players))
            }
        }
    })

    
});

server.listen(port,() => {
    console.log("app did load");
})



function isColideEffect(effect,target){
    if((effect.x  < target.x + target.w) && (effect.x + effect.w > target.x) && (effect.y < target.y + target.h) && (effect.y + effect.h > target.y)){
        return(true);
    }
    return(false);
}