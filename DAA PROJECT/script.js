// Data: puzzles and solutions (from your Python list)
const puzzles = [
  '800134902041096080005070010008605000406310009023040860500709000010080040000401006',
  '165293004000001632023060090009175000500900018002030049098000006000000950000429381',
  '000003610000015007000008090086000700030800100500120309005060904060900530403701008',
  '001408006093520741000010520602080300007060000005039060064052109020000654500607083',
  '005346170000000050000800009502930741070000003000700020090050632207600400600420007',
  '048301560360008090910670003020000935509010200670020010004002107090100008150834029',
  '008317000004205109000040070327160904901450000045700800030001060872604000416070080',
  '405001068073628500009003070240790030006102005950000021507064213080217050612300007',
  '087002010204017003006800705508001000640008100002050670439180007020900030700023091',
  '620740100070100052508000370067300900090000060800970031002000006000800000450002003'
];

const solutions = [
  '867134952241596783395872614978625431456318279123947865534769128619283547782451396',
  '165293874974851632823764195489175263536942718712638549398517426241386957657429381',
  '728493615349615827651278493186539742932847156574126389815362974267984531493751268',
  '251478936893526741476913528642185397937264815185739462364852179728391654519647283',
  '925346178786291354341875269562938741174562983839714526498157632217683495653429817',
  '748391562365248791912675483421786935589413276673529814834962157296157348157834629',
  '298317645764285139153946278327168954981453726645792813539821467872634591416579382',
  '425971368173628594869543172241795836736182945958436721597864213384217659612359487',
  '987532416254617983316849725578261349643798152192354678439185267821976534765423891',
  '623745198974138652518269374267381945391524867845976231782493516136857429459612783'
];

// DOM
const presetSelect = document.getElementById('presetSelect');
const loadPreset = document.getElementById('loadPreset');
const clearBtn = document.getElementById('clearBtn');
const fillZeros = document.getElementById('fillZeros');
const boardEl = document.getElementById('sudokuBoard');
const solveBtn = document.getElementById('solveBtn');
const downloadBtn = document.getElementById('downloadBtn');
const animateToggle = document.getElementById('animateToggle');
const statusEl = document.getElementById('status').querySelector('span');
const verifyEl = document.getElementById('verify');

// populate preset select
for (let i = 0; i < puzzles.length; i++) {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = `Puzzle ${i}`;
  presetSelect.appendChild(opt);
}

// state
let board = Array.from({length:9}, ()=>Array(9).fill(0));
let givenMask = Array.from({length:9}, ()=>Array(9).fill(false));
let animDelay = 8; // ms per step when animate

// build board UI
function buildBoardUI(){
  boardEl.innerHTML = '';
  for (let i=0;i<81;i++){
    const cell = document.createElement('div');
    cell.className = 'cell';
    // thicker lines for 3x3 edges
    const row = Math.floor(i/9), col = i%9;
    if ((col+1)%3===0 && col!==8) cell.classList.add('thick-right');
    if ((row+1)%3===0 && row!==8) cell.classList.add('thick-bottom');

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 1;
    input.inputMode = 'numeric';
    input.dataset.r = row;
    input.dataset.c = col;
    input.addEventListener('input', onCellInput);
    input.addEventListener('focus', ()=> input.select());
    cell.appendChild(input);
    boardEl.appendChild(cell);
  }
}
buildBoardUI();

function onCellInput(e){
  const v = e.target.value.replace(/[^0-9]/g,'').slice(0,1);
  e.target.value = v;
  const r = +e.target.dataset.r, c = +e.target.dataset.c;
  board[r][c] = v === '' ? 0 : Number(v);
  givenMask[r][c] = v !== '' && v !== '0';
  updateCellStyles();
  status('Edited');
}

// render a puzzle string onto board
function loadPuzzleString(str){
  for (let r=0;r<9;r++){
    for (let c=0;c<9;c++){
      const v = Number(str[r*9 + c]);
      board[r][c] = v;
      givenMask[r][c] = v !== 0;
    }
  }
  updateUIFromBoard();
  status('Preset loaded');
  verifyEl.textContent = '';
}

function updateUIFromBoard(){
  const inputs = boardEl.querySelectorAll('input');
  inputs.forEach(inp=>{
    const r = +inp.dataset.r, c = +inp.dataset.c;
    const v = board[r][c];
    inp.value = v === 0 ? '' : String(v);
    inp.disabled = givenMask[r][c];
    inp.parentElement.classList.toggle('given', givenMask[r][c]);
    inp.parentElement.classList.remove('solved');
  });
  updateCellStyles();
}

// styles for solved vs given
function updateCellStyles(){
  const inputs = boardEl.querySelectorAll('input');
  inputs.forEach(inp=>{
    const r = +inp.dataset.r, c = +inp.dataset.c;
    const parent = inp.parentElement;
    parent.classList.toggle('given', givenMask[r][c]);
    parent.classList.toggle('solved', !givenMask[r][c] && board[r][c] !== 0);
  });
}

// board helpers
function boardToString(){
  return board.flat().map(n=>n||0).join('');
}

function clearBoard(){
  board = Array.from({length:9}, ()=>Array(9).fill(0));
  givenMask = Array.from({length:9}, ()=>Array(9).fill(false));
  updateUIFromBoard();
  status('Cleared');
  verifyEl.textContent = '';
}

function fillZerosForBlanks(){
  for (let r=0;r<9;r++) for (let c=0;c<9;c++){
    if (!givenMask[r][c]) board[r][c] = 0;
  }
  updateUIFromBoard();
  status('Filled blanks as zeros');
}

// solving logic: backtracking in JS with optional animation
function findEmpty(b){
  for (let r=0;r<9;r++) for (let c=0;c<9;c++) if (b[r][c]===0) return [r,c];
  return null;
}
function validAt(b, num, r, c){
  if (b[r].includes(num)) return false;
  for (let i=0;i<9;i++) if (b[i][c]===num) return false;
  const br = Math.floor(r/3)*3, bc = Math.floor(c/3)*3;
  for (let i=br;i<br+3;i++) for (let j=bc;j<bc+3;j++) if (b[i][j]===num) return false;
  return true;
}

let stopRequested = false;
async function solveWithBacktrack(animate=true){
  stopRequested = false;
  const b = board.map(r=>r.slice());

  async function stepSolve(){
    if (stopRequested) return false;
    const empty = findEmpty(b);
    if (!empty) {
      // copy solved into ui board
      for (let r=0;r<9;r++) for (let c=0;c<9;c++){
        board[r][c] = b[r][c];
        givenMask[r][c] = givenMask[r][c]; // unchanged
      }
      updateUIFromBoard();
      status('Solved');
      return true;
    }
    const [r,c] = empty;
    for (let num=1; num<=9; num++){
      if (validAt(b,num,r,c)){
        b[r][c] = num;
        if (animate){
          board[r][c] = num;
          updateUIFromBoard();
          await sleep(animDelay);
        }
        if (await stepSolve()) return true;
        b[r][c] = 0;
        if (animate){
          board[r][c] = 0;
          updateUIFromBoard();
          await sleep(animDelay);
        }
      }
    }
    return false;
  }

  status('Solving...');
  const ok = await stepSolve();
  if (!ok) status('No solution found');
  return ok;
}

function sleep(ms){ return new Promise(res=>setTimeout(res, ms)); }

// events
loadPreset.addEventListener('click', ()=>{
  const idx = Number(presetSelect.value || 0);
  loadPuzzleString(puzzles[idx]);
  verifyEl.textContent = '';
});

clearBtn.addEventListener('click', clearBoard);
fillZeros.addEventListener('click', fillZerosForBlanks);

solveBtn.addEventListener('click', async ()=>{
  solveBtn.disabled = true;
  const animate = animateToggle.checked;
  const ok = await solveWithBacktrack(animate);
  // verification if preset
  const idx = Number(presetSelect.value || 0);
  const presetString = puzzles[idx];
  const solvedString = boardToString();
  if (presetString && presetString.length===81 && solvedString.length===81){
    if (solutions[idx] && solvedString === solutions[idx]) {
      verifyEl.textContent = '✅ Verified: solution matches expected.';
      verifyEl.style.color = '';
    } else if (solutions[idx]) {
      verifyEl.textContent = '⚠️ Solved but does NOT match expected preset solution.';
      verifyEl.style.color = 'var(--danger)';
    } else {
      verifyEl.textContent = '';
    }
  }
  solveBtn.disabled = false;
});

downloadBtn.addEventListener('click', ()=>{
  const txt = boardToString();
  const blob = new Blob([txt], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sudoku_solution.txt';
  a.click();
  URL.revokeObjectURL(a.href);
  status('Downloaded solution');
});

// small helpers
function status(txt){ statusEl.textContent = txt; }

// init load puzzle 0
loadPuzzleString(puzzles[0]);
