var ball = new Player(400,400,30,30,0,6);
mainCamera = Camera.addTo(ball)
Physics.addTo(ball)
Controller.addTo(ball)


function attack(e){
    if(ball.attackCooldown == 0){
        if((e.key == "o")){
            let gall = new Effect(30 - 90 * ball.direction,0,60,30,3 - ball.direction,6,ball,ball.direction,10)
            ball.effects.push(gall) 
            ball.stunned = 10;
            ball.attackCooldown = 10;
        }
        if((e.key == "p")){
            let gall = new Effect(30 - 60 * ball.direction,-30,30,60,4,6,ball,3,20)
            ball.effects.push(gall) 
            ball.stunned = 10;
            ball.attackCooldown = 10;

        }
    }
}




window.addEventListener('keydown',attack);

