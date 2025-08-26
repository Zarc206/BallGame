var canvas = document.getElementById("frame");
var ctx = canvas.getContext('2d');
var layers = [[],[],[],[],[],[],[],[],[]];
var drawLayers;
var backgroundColor = "white"
var keys = {
    w:false,
    a:false,
    s:false,
    d:false,
}
var mainCamera;
var renderDistance = 10000;
var hitboxesVisible = true;
var time = 0;

const socket = io()

socket.on('newDrawings',(layers2) =>{
    drawLayers = layers2
})

socket.on('newPlayers',(players) =>{
    playerDrawings = players
})
socket.on('applyAttack',(vector) =>{
    ball.hp -= vector[2];
    ball.vectors[vector[0]] = vector[1];
    ball.stunned = 10
})




canvas.style.position = "absolute";
canvas.style.top = 0;
canvas.style.left = 0;
canvas.style.imageRendering = "pixelated";

canvas.height = screen.height;
canvas.width = screen.width;
canvas.style.height = screen.height;
canvas.style.width = screen.width;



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
        this.rotate = 0;
        this.unbound = false;
       socket.emit('pushItem',(this))
    }

    draw(){
        if(this.unbound){
            ctx.drawImage(this.img,this.x,this.y,this.w,this.h);
        } else if (this.rotate != 0){
            ctx.translate(this.x + this.w/2,this.y + this.h/2)
            ctx.rotate(this.rotate);
            ctx.translate(-this.x - this.w/2,-this.y - this.h/2)

            ctx.drawImage(this.img,this.x - mainCamera.x,this.y - mainCamera.y,this.w,this.h);
            
            ctx.translate(this.x + this.w/2,this.y + this.h/2)
            ctx.rotate(-this.rotate);
            ctx.translate(-this.x - this.w/2,-this.y - this.h/2)


        } else {
            ctx.drawImage(this.img,this.x - mainCamera.x,this.y - mainCamera.y,this.w,this.h);
        }
    }
}
class Player{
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
        this.hp = 100;
        this.stunned = 0;
        this.direction = 0;
        this.attackCooldown = 0;

    }

    draw(){
        if(this.unbound){
            ctx.drawImage(this.img,this.x,this.y,this.w,this.h);
        } else if (this.rotate != 0){
            ctx.translate(this.x + this.w/2,this.y + this.h/2)
            ctx.rotate(this.rotate);
            ctx.translate(-this.x - this.w/2,-this.y - this.h/2)

            ctx.drawImage(this.img,this.x - mainCamera.x,this.y - mainCamera.y,this.w,this.h);
            
            ctx.translate(this.x + this.w/2,this.y + this.h/2)
            ctx.rotate(-this.rotate);
            ctx.translate(-this.x - this.w/2,-this.y - this.h/2)


        } else {
            ctx.drawImage(this.img,this.x - mainCamera.x,this.y - mainCamera.y,this.w,this.h);
        }
    }
}
class Effect{
    constructor(x,y,w,h,img,layer,owner,direction,force){
        this.xOff = x;
        this.yOff = y;
        this.x = owner.x;
        this.y = owner.y;
        this.w = w;
        this.h = h;
        this.img = img;
        this.layer = layer;
        layers[layer].push(this);
        this.components = [];
        this.rotate = 0;
        this.unbound = false;
        this.life = 10;
        this.direction = direction;
        this.force = force;
    }
}
class EmptyDrawing{
      constructor(x,y,layer){
        this.x = x;
        this.y = y;
        this.layer = layer;
        layers[layer].push(this);
        this.components = [];
        this.unbound = false;
    } 
    draw(){}
    

}
class Floor{
    constructor(x,y,w,h,tw,th,img){
        this.x = x;
        this.y = y;
        this.h = h; 
        this.w = w;
        this.tw = tw;
        this.th = th;
        this.img = document.createElement('img');
        this.img.src = img;
        for(let drawY = 0; drawY < this.h; drawY++){
            for(let drawX = 0; drawX < this.w; drawX++){
                let b = new Drawing(this.x + drawX * this.tw,this.y + drawY * this.th,this.tw,this.th,img,layers.length - 1);
            }
        }
    }

    draw(){
        for(let drawY = 0; drawY < this.h; drawY++){
            for(let drawX = 0; drawX < this.w; drawX++){
                ctx.drawImage(this.img,this.x + drawX * this.tw - mainCamera.x,this.y + drawY * this.th - mainCamera.y,this.tw,this.th);
            }
        }
    }
}
class Hitbox{
    constructor(x,y,w,h){
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.components = [];
        this.layer = 0;
        layers[0].push(this);
    }

    draw(){
        if(hitboxesVisible){
            ctx.fillStyle = "orange"
            ctx.fillRect(this.x,this.y,this.w,this.h);
        }
    }
}
class Divobject{
    constructor(x,y,w,h,img){
        this.b = document.createElement('div');
        this.b.style.position = "absolute";
        this.b.style.left = x;
        this.b.style.top = y;
        this.b.style.width = w;
        this.b.style.height = h;
        this.b.style.backgroundImage = img;
        this.b.style.backgroundSize = this.b.style.width + " " + this.b.style.height;
        this.components = [];
        document.body.appendChild(this.b);
    }
}
class IsometricGrid{
    constructor(h,w){
        this.h = h;
        this.w = w;
        this.x = -40;
        this.y = 400;
        this.grid = [];
        this.overGrid = [];
        this.components = [];
        this.layer = 6;
        layers[6].push(this);
        for(let y = 0; y < h; y++){
            this.grid.push([]);
            this.overGrid.push([]);
            for(let x = 0; x < w; x++){
                this.grid[y].push(null);
                this.overGrid[y].push(null);
            }
        }
    }

    getCords(x,y){
        let cords = [0,0];
        cords[0] = (x-y)/15 * 8 + this.x
        cords[1] = (x+y)/25  * 8 + this.y
        return(cords)
    }

    draw(){
        for(let y = 0; y < this.grid.length; y++){
            for(let x =  this.grid[y].length - 1; x >= 0 ; x--){
                if(this.overGrid[y][x] != null){
                    ctx.drawImage(this.overGrid[y][x].img,this.x + x * 25 + 25*y - mainCamera.x ,this.y + y * 15 - 15 * x  - mainCamera.y,50,50);
                } else if(this.grid[y][x] != null){
                    ctx.drawImage(this.grid[y][x].img,this.x + x * 25 + 25*y - mainCamera.x ,this.y + y * 15 - 15 * x  - mainCamera.y,50,50);
                }
            }
        }
    }
}
class IsometricGridPiece{
    constructor(x,y,img,grid,overGrid){
        this.x = x;
        this.y = y;
        this.img = img;
        this.grid = grid;
        this.overGrid = overGrid;
        this.level = 1;
        if(overGrid){
            this.grid.overGrid[y][x] = this;
        } else {
            this.grid.grid[y][x] = this;
        }
    }
}
class IsometricObject{
    constructor(x,y,w,h,img,layer,grid){
        this.grid = grid;
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.img = img;
        this.layer = layer;
        layers[layer].push(this);
        this.components = [];
    }

    draw(){
        ctx.drawImage(this.img,this.grid.getCords(this.x,this.y)[0] - mainCamera.x,this.grid.getCords(this.x,this.y)[1] - mainCamera.y,this.w,this.h);
    }
}






function animate(){
socket.emit('start')

    time++;
    ctx.fillStyle = "cornflowerBlue";
    ctx.fillRect(0,0,canvas.width, canvas.height);
    window.requestAnimationFrame(animate);
    for(let layerNum = layers.length - 1; layerNum > -1; layerNum--){
        for(let drawingNum = 0; drawingNum < layers[layerNum].length; drawingNum++){
            let drawObject = layers[layerNum][drawingNum];
            if(((drawObject.components.includes(mainCamera)))|| (Math.abs(drawObject.x - mainCamera.x - mainCamera.centerX) < renderDistance) && (Math.abs(drawObject.y - mainCamera.y - mainCamera.centerY) < renderDistance)){
                for(let componentNum = 0; componentNum < drawObject.components.length; componentNum++){
                    drawObject.components[componentNum].frameStep(drawObject);
                }
            }
        }
    }
    for(let layerNum = drawLayers.length - 1; layerNum > -1; layerNum--){
        for(let drawingNum = 0; drawingNum < drawLayers[layerNum].length; drawingNum++){
            let drawObject = drawLayers[layerNum][drawingNum];
            if(((drawObject.components.includes(mainCamera)))|| (Math.abs(drawObject.x - mainCamera.x - mainCamera.centerX) < renderDistance) && (Math.abs(drawObject.y - mainCamera.y - mainCamera.centerY) < renderDistance)){
                if(typeof drawObject.img == "number"){
                ctx.drawImage(images[drawObject.img],drawObject.x - mainCamera.x,drawObject.y - mainCamera.y,drawObject.w,drawObject.h);                
                }
            }
        }
    }
    for(let i = 0; i <playerDrawings.length; i++){
        console.log(playerDrawings[i].rotate)

            ctx.translate(playerDrawings[i].x + playerDrawings[i].w/2 - mainCamera.x,playerDrawings[i].y + playerDrawings[i].h/2 - mainCamera.y)
            ctx.rotate(playerDrawings[i].rotate);
            ctx.translate(-playerDrawings[i].x - playerDrawings[i].w/2 + mainCamera.x,-playerDrawings[i].y - playerDrawings[i].h/2 + mainCamera.y)

            ctx.drawImage(images[playerDrawings[i].img],playerDrawings[i].x - mainCamera.x,playerDrawings[i].y - mainCamera.y,playerDrawings[i].w,playerDrawings[i].h);                
            
            ctx.translate(playerDrawings[i].x + playerDrawings[i].w/2 - mainCamera.x,playerDrawings[i].y + playerDrawings[i].h/2 - mainCamera.y)
            ctx.rotate(-playerDrawings[i].rotate);
            ctx.translate(-playerDrawings[i].x - playerDrawings[i].w/2 + mainCamera.x,-playerDrawings[i].y - playerDrawings[i].h/2 + mainCamera.y)

        if(playerDrawings[i].effects != null){
            for(let ii = 0; ii < playerDrawings[i].effects.length; ii++){
                ctx.drawImage(images[playerDrawings[i].effects[ii].img],playerDrawings[i].effects[ii].x - mainCamera.x,playerDrawings[i].effects[ii].y - mainCamera.y,playerDrawings[i].effects[ii].w,playerDrawings[i].effects[ii].h);                
            }
        }
    }

    ctx.fillStyle = "black";
    ctx.fillRect(0,0,520,70);
    ctx.fillStyle = "white";
    ctx.fillRect(10,10,500,50);
    ctx.fillStyle = "red";
    ctx.fillRect(10,10,5 * ball.hp,50);
    if(ball.hp <= 0){
        ball = 0;
        socket.emit('playerLose')
    }

    if(ball.stunned > 0){
        ball.stunned--;
    }
    if(ball.attackCooldown > 0){
        ball.attackCooldown--;
    }
    

}
function keysPressed(e){
    if(e.key == "w"){
        keys.w = true;
    }
    if(e.key == "a"){
        keys.a = true;
    }
    if(e.key == "s"){
        keys.s = true;
    }
    if(e.key == "d"){
        keys.d = true;
    }
    
}
function keysReleased(e){
    if(e.key == "w"){
        keys.w = false;
    }
    if(e.key == "a"){
        keys.a = false;
    }
    if(e.key == "s"){
        keys.s = false;
    }
    if(e.key == "d"){
        keys.d = false;
    }
}
function isColide(a,b){
    if((a.x + a.w > b.x) && (b.x + b.w > a.x) && (a.y + a.h > b.y) && (b.y + b.h > a.y)){
        return(true);
    }
    return(false);
}




window.addEventListener('keydown',keysPressed);
window.addEventListener('keyup',keysReleased);
animate();