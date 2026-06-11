const board = document.getElementById('board');
const diceResult = document.getElementById('diceResult');
const winner = document.getElementById('winner');
const currentPlayerText = document.getElementById('currentPlayer');
const rollBtn = document.getElementById('rollBtn');
const startBtn = document.getElementById('startGame');
const numPlayersSelect = document.getElementById('numPlayers');
const diceDiv = document.getElementById('dice');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');

confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;

let numPlayers = 2;
let playerPositions = [];
let currentPlayerIndex = 0;

// Snakes & Ladders
const snakes = {16:6, 48:30, 79:19, 93:68};
const ladders = {3:22, 5:8, 20:29, 27:56, 72:91, 80:99};

// Create board
function createBoard() {
  board.innerHTML = '';
  for(let i=100;i>=1;i--){
    const cell = document.createElement('div');
    cell.className='cell';
    cell.id=`cell-${i}`;
    cell.innerText=i;
    board.appendChild(cell);
  }
  drawSnakesLadders();
}

// Draw snakes and ladders
function drawSnakesLadders(){
  Object.keys(snakes).forEach(head=>{
    const fromCell = document.getElementById(`cell-${head}`);
    const toCell = document.getElementById(`cell-${snakes[head]}`);
    const snakeDiv = document.createElement('div');
    snakeDiv.className='snake';
    snakeDiv.style.top='0';
    snakeDiv.style.left='0';
    fromCell.appendChild(snakeDiv);
  });
  Object.keys(ladders).forEach(bottom=>{
    const fromCell = document.getElementById(`cell-${bottom}`);
    const toCell = document.getElementById(`cell-${ladders[bottom]}`);
    const ladderDiv = document.createElement('div');
    ladderDiv.className='ladder';
    ladderDiv.style.top='0';
    ladderDiv.style.left='0';
    fromCell.appendChild(ladderDiv);
  });
}

// Start game
startBtn.addEventListener('click',()=>{
  numPlayers = parseInt(numPlayersSelect.value);
  playerPositions = Array(numPlayers).fill(1);
  currentPlayerIndex=0;
  diceResult.textContent='Dice: -';
  winner.textContent='';
  currentPlayerText.textContent=`Current Player: ${currentPlayerIndex+1}`;
  createBoard();
  updatePlayers();
  rollBtn.disabled=false;
});

// Update players on board
function updatePlayers(){
  document.querySelectorAll('.player').forEach(p=>p.remove());
  playerPositions.forEach((pos,i)=>{
    const cell=document.getElementById(`cell-${pos}`);
    if(cell){
      const playerDiv=document.createElement('div');
      playerDiv.className=`player player-${i+1}`;
      cell.appendChild(playerDiv);
    }
  });
}

// Move player
async function movePlayer(playerIndex, steps){
  for(let i=0;i<steps;i++){
    if(playerPositions[playerIndex]>=100) break;
    playerPositions[playerIndex]++;
    updatePlayers();
    await new Promise(res=>setTimeout(res,300));
  }
  const pos=playerPositions[playerIndex];
  if(snakes[pos]) await jumpPlayer(playerIndex, snakes[pos]);
  if(ladders[pos]) await jumpPlayer(playerIndex, ladders[pos]);

  if(playerPositions[playerIndex]>=100){
    winner.textContent=`🎉 Player ${playerIndex+1} Wins!`;
    rollBtn.disabled=true;
    startConfetti();
  }
}

async function jumpPlayer(playerIndex, to){
  await new Promise(res=>setTimeout(res,300));
  playerPositions[playerIndex]=to;
  updatePlayers();
  await new Promise(res=>setTimeout(res,300));
}

// Dice roll animation
function rollDiceAnimation(){
  const diceFaces=['\u2680','\u2681','\u2682','\u2683','\u2684','\u2685'];
  let count=0;
  return new Promise(resolve=>{
    const interval=setInterval(()=>{
      diceDiv.textContent=diceFaces[Math.floor(Math.random()*6)];
      count++;
      if(count>10){
        clearInterval(interval);
        const roll=Math.floor(Math.random()*6)+1;
        diceDiv.textContent=diceFaces[roll-1];
        resolve(roll);
      }
    },50);
  });
}

// Roll button
rollBtn.addEventListener('click', async ()=>{
  const roll=await rollDiceAnimation();
  diceResult.textContent=`Dice: ${roll}`;
  await movePlayer(currentPlayerIndex,roll);
  if(playerPositions[currentPlayerIndex]<100){
    currentPlayerIndex=(currentPlayerIndex+1)%numPlayers;
    currentPlayerText.textContent=`Current Player: ${currentPlayerIndex+1}`;
  }
});

// Confetti
let confettiParticles=[];
function startConfetti(){
  confettiParticles=Array(150).fill().map(()=>{
    return {x:Math.random()*confettiCanvas.width,
            y:Math.random()*confettiCanvas.height,
            r:Math.random()*6+4,
            d:Math.random()*10+10,
            color:`hsl(${Math.random()*360},100%,50%)`,
            tilt:Math.random()*10-10,
            tiltAngleIncrement: Math.random()*0.07+0.05,
            tiltAngle:0
          };
  });
  requestAnimationFrame(drawConfetti);
}

function drawConfetti(){
  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  confettiParticles.forEach(p=>{
    ctx.beginPath();
    ctx.lineWidth=p.r/2;
    ctx.strokeStyle=p.color;
    ctx.moveTo(p.x + p.tilt + p.r/4, p.y);
    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r/4);
    ctx.stroke();
    p.tiltAngle+=p.tiltAngleIncrement;
    p.y += (Math.cos(p.d)+1+ p.r/2)/2;
    p.x += Math.sin(p.tiltAngle);
    if(p.y>confettiCanvas.height){p.y=0;p.x=Math.random()*confettiCanvas.width;}
  });
  requestAnimationFrame(drawConfetti);
}

window.addEventListener('resize',()=>{
  confettiCanvas.width=window.innerWidth;
  confettiCanvas.height=window.innerHeight;
});