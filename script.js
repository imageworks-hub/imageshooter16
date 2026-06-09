const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize(){

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}

resize();

window.addEventListener("resize", resize);

/////////////////////////////////////////////////
// プレイヤー
/////////////////////////////////////////////////

const player = {
    x:window.innerWidth/2,
    y:window.innerHeight-100,
    speed:7
};

let moveLeft = false;
let moveRight = false;
let moveUp = false;
let moveDown = false;

let bullets=[];

let enemyBullets=[];
let bossBullets=[];

/////////////////////////////////////////////////
// スコア
/////////////////////////////////////////////////

/////////////////////////////////////////////////
// スコア
/////////////////////////////////////////////////

let score=0;
let lives=3;
let gameOver=false;
let clearFlag = false;
let damageCooldown = 0;


/////////////////////////////////////////////////
// 敵42体
/////////////////////////////////////////////////

let enemies=[];

for(let r=0;r<6;r++){
    for(let c=0;c<7;c++){

        enemies.push({
            x: canvas.width*(c+1)/8,
            y: canvas.height*0.1+r*50,
            alive: true
        });

    }
}

let enemyDir=1;



/////////////////////////////////////////////////
// ボス
/////////////////////////////////////////////////

let bossShotTimer=0;

const boss={
    x:canvas.width/2,
    y:canvas.height*0.15,
    hp:100,
    angle:0,
    speed:3,
    dir:1
};

let explosions = [];

for(let i=0;i<8;i++){

    let angle=i*Math.PI/4;

    bossBullets.push({

        x:boss.x,
        y:boss.y,

        dx:Math.cos(angle)*4,
        dy:Math.sin(angle)*4

    });

}



/////////////////////////////////////////////////
// スマホ操作
/////////////////////////////////////////////////

canvas.addEventListener("touchmove",(e)=>{

    e.preventDefault();

    player.x = e.touches[0].clientX;
    player.y = e.touches[0].clientY;

});

canvas.addEventListener("touchstart",(e)=>{

    e.preventDefault();

    // GAME OVERまたはCLEARならリスタート
    if(gameOver || clearFlag){

        location.reload();
        return;

    }

    bullets.push({
        x: player.x,
        y: player.y
    });

});

/////////////////////////////////////////////////
// 更新
/////////////////////////////////////////////////

function update(){

    if(gameOver || clearFlag) return;

    if(damageCooldown > 0){
    damageCooldown--;
}

    if(moveLeft){
    player.x -= player.speed;
}

if(moveRight){
    player.x += player.speed;
}

if(moveUp){
    player.y -= player.speed;
}

if(moveDown){
    player.y += player.speed;
}

if(player.x < 20){
    player.x = 20;
}

if(player.x > canvas.width - 20){
    player.x = canvas.width - 20;
}

if(player.y < 20){
    player.y = 20;
}

if(player.y > canvas.height - 20){
    player.y = canvas.height - 20;
}


    if(player.x > canvas.width-20){
    player.x = canvas.width-20;
}

    bullets.forEach(b => {
    b.y -= 10;
});

bullets = bullets.filter(b => b.y > -20);
enemyBullets.forEach(b=>{

    b.y += 5;

    if(
        Math.abs(b.x-player.x)<20 &&
        Math.abs(b.y-player.y)<20
    ){
        lives--;
        b.y=9999;
    }

});

    enemies.forEach(e=>{

        if(!e.alive)return;

        e.x+=enemyDir;

    });

    let edge=false;

    enemies.forEach(e=>{

        if(!e.alive)return;

        if(e.x < 30 || e.x > canvas.width - 30)
            edge=true;

    });

    if(edge){

        enemyDir*=-1;

        enemies.forEach(e=>e.y+=20);

    }

    boss.angle+=0.03;

    boss.x += boss.speed * boss.dir;

if(boss.x > canvas.width - 80){

    boss.dir = -1;

}

if(boss.x < 80){

    boss.dir = 1;

}

    bullets.forEach(b=>{

        enemies.forEach(e=>{

            if(!e.alive)return;

            if(
                Math.abs(b.x-e.x)<20 &&
                Math.abs(b.y-e.y)<20
            ){
                e.alive=false;
                score+=10;
                b.y=-100;
            }

        });

        let dx=b.x-boss.x;
        let dy=b.y-boss.y;

        if(Math.sqrt(dx*dx+dy*dy)<70){

            boss.hp--;
            score+=50;
            b.y=-100;

            // ボス撃破
    if(boss.hp <= 0 && !clearFlag){

    clearFlag = true;

    for(let i=0;i<50;i++){

        explosions.push({

            x:boss.x,
            y:boss.y,
            dx:(Math.random()-0.5)*10,
            dy:(Math.random()-0.5)*10,
            size:10+Math.random()*20

        });

    }

}

        }

    });

    if(Math.random()<0.01){

    let aliveEnemies=enemies.filter(e=>e.alive);

    if(aliveEnemies.length){

        let e=aliveEnemies[
            Math.floor(Math.random()*aliveEnemies.length)
        ];

        enemyBullets.push({
            x:e.x,
            y:e.y
        });
    }
}

bossShotTimer++;

if(bossShotTimer > 60){

    bossShotTimer = 0;

    let bulletCount = 8;

    if(boss.hp <= 50){

        bulletCount = 12;

    }

    for(let i=0;i<bulletCount;i++){

        let angle = i * Math.PI * 2 / bulletCount;

        bossBullets.push({

            x:boss.x,
            y:boss.y,

            dx:Math.cos(angle)*4,
            dy:Math.sin(angle)*4

        });

    }

}

bossBullets.forEach(b=>{

    b.x += b.dx;
    b.y += b.dy;

    if(
        damageCooldown <= 0 &&
        Math.abs(b.x-player.x)<20 &&
        Math.abs(b.y-player.y)<20
    ){
        lives--;
        damageCooldown = 60;

        b.x = -9999;
        b.y = -9999;
    }

});

bossBullets = bossBullets.filter(b =>

    b.x > -50 &&
    b.x < canvas.width + 50 &&
    b.y > -50 &&
    b.y < canvas.height + 50

);

if(score>=10000){

    clearFlag=true;

}

if(lives<=0){

    gameOver=true;

}

explosions.forEach(e=>{

    e.x += e.dx;
    e.y += e.dy;
    e.size *= 0.96;

});

explosions = explosions.filter(e=>e.size > 1);

}





/////////////////////////////////////////////////
// 描画
/////////////////////////////////////////////////

function draw(){

    ctx.fillStyle="#020514";
    ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
);

    // ボス
    ctx.fillStyle="#c89a5d";

    ctx.beginPath();
    ctx.arc(boss.x,boss.y,70,0,Math.PI*2);
    ctx.fill();

    // 王冠
    ctx.fillStyle="gold";
    ctx.fillRect(boss.x-40,boss.y-95,80,20);

    // 敵
    ctx.fillStyle="#b066ff";

    enemies.forEach(e=>{

        if(!e.alive)return;

        ctx.beginPath();
        ctx.arc(e.x,e.y,18,0,Math.PI*2);
        ctx.fill();

    });

    // プレイヤー
ctx.fillStyle = "white";

ctx.beginPath();
ctx.moveTo(player.x, player.y - 20);
ctx.lineTo(player.x - 15, player.y + 20);
ctx.lineTo(player.x + 15, player.y + 20);
ctx.closePath();
ctx.fill();


    // 弾
ctx.fillStyle = "skyblue";

bullets.forEach(b => {

    ctx.fillRect(
        b.x - 2,
        b.y,
        4,
        10
    );

});

ctx.fillStyle="red";

enemyBullets.forEach(b=>{

    ctx.fillRect(
        b.x-3,
        b.y,
        6,
        12
    );

});

ctx.fillStyle="orange";

bossBullets.forEach(b=>{

    ctx.beginPath();
    ctx.arc(b.x,b.y,5,0,Math.PI*2);
    ctx.fill();

});

ctx.fillStyle="orange";

explosions.forEach(e=>{

    ctx.beginPath();
    ctx.arc(
        e.x,
        e.y,
        e.size,
        0,
        Math.PI*2
    );
    ctx.fill();

});

    // UI
    ctx.fillStyle="white";
    ctx.font="32px monospace";

    ctx.fillText("SCORE "+score,20,40);
    ctx.fillText("HP "+boss.hp,20,80);

    ctx.fillStyle = "red";
ctx.textAlign = "right";

ctx.fillText(
    "♥".repeat(Math.max(0, lives)),
    canvas.width - 20,
    40
);

ctx.textAlign = "left";

    if(gameOver){

    ctx.fillStyle="red";
    ctx.font="80px sans-serif";
    ctx.textAlign="center";

    ctx.fillText(
        "GAME OVER",
        canvas.width/2,
        canvas.height/2
    );

}

if(clearFlag){

    ctx.fillStyle="cyan";
    ctx.font="90px sans-serif";
    ctx.textAlign="center";

    ctx.fillText(
        "CLEAR",
        canvas.width/2,
        canvas.height/2
    );

}

}

/////////////////////////////////////////////////

function loop(){

    update();
    draw();

    requestAnimationFrame(loop);

}

loop();

document.addEventListener("keydown", function(e){

    if(e.code === "Space"){

        bullets.push({
            x: player.x,
            y: player.y
        });

    }

});

document.addEventListener("keydown", function(e){

    if(e.key === "ArrowLeft") moveLeft = true;
    if(e.key === "ArrowRight") moveRight = true;
    if(e.key === "ArrowUp") moveUp = true;
    if(e.key === "ArrowDown") moveDown = true;

    if(e.code === "Space"){

    if(gameOver || clearFlag){

        location.reload();

    }else{

        bullets.push({
            x:player.x,
            y:player.y
        });

    }

}

});

document.addEventListener("keyup", function(e){

    if(e.key === "ArrowLeft") moveLeft = false;
    if(e.key === "ArrowRight") moveRight = false;
    if(e.key === "ArrowUp") moveUp = false;
    if(e.key === "ArrowDown") moveDown = false;

});