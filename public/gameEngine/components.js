
class Controller{

    constructor(){
        this.moveSpeed = 8;
        this.jumpSpeed = 25;
        this.enabled = true;


        //added
        this.bindGrid = null
    }

    static addTo(parent){
        let c = new Controller();
        parent.components.push(c);
        parent.controller = c;
        return(c);
    }

    frameStep(parent){
        if(this.enabled){
            if(parent.vectors == null){
                
                let xChange = 0;
                let yChange = 0;
                if (keys.d){
                    xChange += this.moveSpeed;
                }
                if (keys.a){
                    xChange -= this.moveSpeed;
                }
                if (keys.s){
                    yChange += this.moveSpeed;
                }
                if (keys.w){
                    yChange -= this.moveSpeed;
                }

                if((xChange != 0) && (yChange != 0)){
                    xChange = xChange / 2 * Math.sqrt(2);
                    yChange = yChange / 2 * Math.sqrt(2);
                }

                if(this.bindGrid != null){

                    if(this.bindGrid.grid[Math.floor((parent.x + xChange + 5)/45)][ Math.floor(-1 * (parent.y + yChange - 5)/45) - 1] == null){
                        xChange = 0;
                        yChange = 0;
                    }
                }


                parent.x += xChange;
                parent.y += yChange;
                
            } else {
            if(parent.stunned <= 0){
                if (keys.d){
                        parent.vectors[0] = this.moveSpeed;
                        parent.direction = 0;
                    }
                    if (keys.a){
                        parent.vectors[1] = this.moveSpeed;
                        parent.direction = 1;
                    }
                    if (keys.s){
                        parent.vectors[2] = this.moveSpeed;
                    }
                    if ((keys.w)&&(parent.grounded)){
                        parent.vectors[3] = this.jumpSpeed;
                        parent.grounded = false
                    }  
                }
            }

            for(let i = 0; i < parent.effects.length; i++){
                parent.effects[i].x = parent.x + parent.effects[i].xOff
                parent.effects[i].y = parent.y + parent.effects[i].yOff
                parent.effects[i].life--;
                if(parent.effects[i].life <= 0){
                    parent.effects.splice(i,1);
                    i--;
                }
            }

            socket.emit('updatePlayer',(parent));
        }
    }

}

class RotateController{

    constructor(){
        this.moveSpeed = 5;
        this.rotateSpeed = 0.1;
        this.enabled = true;
        this.maxX = null;
        this.minX = null;
        this.maxY = null;
        this.minY = null;
    }

    static addTo(parent){
        let c = new RotateController();
        parent.components.push(c);
        parent.rotateController = c;
        return(c);
    }

    frameStep(parent){
        if(this.enabled){
            if(parent.vectors == null){
                let moveX = 0;
                let moveY = 0;

                if (keys.d){
                    parent.rotate += this.rotateSpeed;
                }
                if (keys.a){
                    parent.rotate -= this.rotateSpeed;
                }
                if (keys.s){
                    moveY += Math.cos(parent.rotate) * this.moveSpeed;
                    moveX -= Math.sin(parent.rotate) * this.moveSpeed;

                }
                if (keys.w){
                    moveY -= Math.cos(parent.rotate) * this.moveSpeed;
                    moveX += Math.sin(parent.rotate) * this.moveSpeed;            
                }

                parent.x += moveX;
                parent.y += moveY;
                

                if((this.maxX != null) && (parent.x > this.maxX)){
                    parent.x = this.maxX;
                }

                if((this.maxY != null) && (parent.y > this.maxY)){
                    parent.y = this.maxY;
                }

                if((this.minX != null) && (parent.x < this.minX)){
                    parent.x = this.minX;
                }

                if((this.minY != null) && (parent.y < this.minY)){
                    parent.y = this.minY;
                }

            } else {
            if (keys.d){
                    parent.vectors[0] = this.moveSpeed;
                }
                if (keys.a){
                    parent.vectors[1] = this.moveSpeed;
                }
                if (keys.s){
                    parent.vectors[2] = this.moveSpeed;
                }
                if (keys.w){
                    parent.vectors[3] = this.moveSpeed;
                }  
            }
        }
    }

    setBound(bound){
        this.minX = bound.x;
        this.minY = bound.y;
        this.maxX = bound.x + bound.w;
        this.maxY = bound.y + bound.h;
    }

}

class Camera{
    constructor(x,y){
        this.x = x;
        this.y = y;
        this.centerX = x;
        this.centerY = y;
        this.components = [];
    }

    static addTo(parent){
        let c = new Camera(parent.x,parent.y);
        parent.components.push(c);
        parent.camera = c;
        return(c);
    }



    frameStep(parent){
        this.x = parent.x - this.centerX;
        this.y = parent.y - this.centerY;
    }
}

class Physics{
    constructor(){
        this.mass = 1;
        this.friction = 1;
        this.gravity = 1.5
    }

    static addTo(parent){
        let p = new Physics();
        parent.components.push(p);
        parent.physics = p
        parent.vectors = [0,0,0,0];
        parent.grounded = false;
        return(p);
    }

    frameStep(parent){

        let moveX = 0;
        let moveY = 0;

        parent.vectors[2] += this.gravity


        if(parent.vectors[0] > 0){
            moveX += parent.vectors[0];
            parent.vectors[0] -= this.friction;
        }

        if(parent.vectors[2] > 0){
            moveY += parent.vectors[2];
            parent.vectors[2] -= this.friction;

        }

        if(parent.vectors[1] > 0){
            moveX -= parent.vectors[1];
            parent.vectors[1] -= this.friction;

        }

        if(parent.vectors[3] > 0){
            moveY -= parent.vectors[3]
            parent.vectors[3] -= this.friction;
        }

        if(parent.grounded){
            parent.rotate += moveX/40
        }
        

        
        
        parent.x += moveX;
        for(let colidableNum = 0; colidableNum < drawLayers[parent.layer].length; colidableNum++){
            while((drawLayers[parent.layer][colidableNum] != parent) && (isColide(parent,drawLayers[parent.layer][colidableNum]))){
                 
                if(moveX < 0){
                    parent.x++
                } else {
                    parent.x--;
                }
            }
        }

        parent.y += moveY;
        for(let colidableNum = 0; colidableNum < drawLayers[parent.layer].length; colidableNum++){
            while((drawLayers[parent.layer][colidableNum] != parent) && (isColide(parent,drawLayers[parent.layer][colidableNum]))){
                if(moveY < 0){
                    parent.y++
                } else {
                    parent.y--;
                }
                if(parent.vectors[2] > 0){
                    parent.vectors[2] = 0
                    parent.grounded = true;
                } else {
                    parent.vectors[2] = -5
                    parent.vectors[3] = 0

                }

            }
        }


    }


}

class Lifespan{
    constructor(){
        this.startTime = time;
        this.life = 10;
    }

    static addTo(parent){
        let l = new Lifespan();
        parent.components.push(l);
        parent.lifespan = l;
        return(l);
    }

    frameStep(parent){
        if(time >= this.startTime + this.life){
            for(let objectNum = 0; objectNum < layers[parent.layer].length; objectNum++){
                if(layers[parent.layer][objectNum] == parent){
                    layers[parent.layer].splice(objectNum,1);
                }
            }
        }
    }
}

class Inventory{
    constructor(){
        this.startTime = time;
        this.inventoryItems = [];
        this.inventoryNumbers = [];

    }

    static addTo(parent){
        let i = new Inventory();
        parent.components.push(i);
        parent.inventory = i;
        return(i);
    }

    frameStep(parent){}

    addToInventory(item,number){
        let added = false;
        for(let i = 0; i < this.inventoryItems.length; i++){
            if((this.inventoryItems[i] == item) && (!added)){
                added = true;
                this.inventoryNumbers[i] += number;
            }
        }
        if(!added){
            this.inventoryItems.push(item);
            this.inventoryNumbers.push(number);
        }
        console.log(this.inventoryItems);
        console.log(this.inventoryNumbers);
    }

    removeFromInventory(item,number){
        let removed = false;
        for(let i = 0; i < this.inventoryItems.length; i++){
            if((this.inventoryItems[i] == item) && (!removed)){
                removed = true;
                this.inventoryNumbers[i] -= number;

                if(this.inventoryNumbers[i] <= 0){
                    this.inventoryItems.splice(i,1);
                    this.inventoryNumbers.splice(i,1);
                }
            }
        }
        console.log(this.inventoryItems);
        console.log(this.inventoryNumbers);
    }

    containsItem(item){
        for(let i = 0; i < this.inventoryItems.length; i++){
            if(this.inventoryItems[i] == item){
                return(this.inventoryNumbers[i]);
            }
        }
        return(0);
    }
}