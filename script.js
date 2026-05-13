// ===========================
//   MEMORY MATCH GAME - JS
// ===========================

// --- 1. EMOJI DATA ---
const EMOJIS = ['🐶', '🐱', '🦊', '🐸', '🦁', '🐻', '🦄', '🐯'];
// We have 8 emojis → make 2 copies → shuffle → 16 cards total

// --- 2. GAME STATE VARIABLES ---
let cards = [];          // All card DOM elements
let flipped = [];        // Currently flipped cards (max 2)
let matchedPairs = 0;    // How many pairs found
let moves = 0;           // Total moves made
let timerInterval = null;
let seconds = 0;
let canFlip = true;      // Lock flipping while checking

// --- 3. UTILITY: SHUFFLE ARRAY ---
function shuffle(array) {
  // Fisher-Yates Shuffle Algorithm
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// --- 4. CREATE CARDS ---
function createCards() {
  const board = document.getElementById('board');
  board.innerHTML = ''; // Clear old cards
  cards = [];

  // Double the emojis and shuffle
  const emojiPairs = shuffle([...EMOJIS, ...EMOJIS]);

  emojiPairs.forEach((emoji, index) => {
    // Create card element
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.emoji = emoji;  // Store emoji value on card
    card.dataset.index = index;

    // Card inner (for 3D flip)
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">❓</div>
        <div class="card-back">${emoji}</div>
      </div>
    `;

    // Add click event listener
    card.addEventListener('click', handleCardClick);

    board.appendChild(card);
    cards.push(card);
  });
}

// --- 5. HANDLE CARD CLICK ---
function handleCardClick(event) {
  const card = event.currentTarget;

  // Ignore click if:
  // - Game is locked (2 cards already flipped)
  // - Card already flipped
  // - Card already matched
  if (!canFlip) return;
  if (card.classList.contains('flipped')) return;
  if (card.classList.contains('matched')) return;

  // Flip the card
  card.classList.add('flipped');
  flipped.push(card);

  // If 2 cards flipped, check for match
  if (flipped.length === 2) {
    moves++;
    updateMoves();
    canFlip = false; // Lock further flips
    checkForMatch();
  }
}

// --- 6. CHECK IF FLIPPED CARDS MATCH ---
function checkForMatch() {
  const [card1, card2] = flipped;

  if (card1.dataset.emoji === card2.dataset.emoji) {
    // ✅ MATCH FOUND!
    setTimeout(() => {
      card1.classList.add('matched');
      card2.classList.add('matched');
      flipped = [];
      canFlip = true;
      matchedPairs++;
      updatePairs();

      // Check if game is won
      if (matchedPairs === EMOJIS.length) {
        endGame();
      }
    }, 500);

  } else {
    // ❌ NOT A MATCH - Shake and flip back
    card1.classList.add('shake');
    card2.classList.add('shake');

    setTimeout(() => {
      card1.classList.remove('flipped', 'shake');
      card2.classList.remove('flipped', 'shake');
      flipped = [];
      canFlip = true;
    }, 900);
  }
}

// --- 7. TIMER FUNCTIONS ---
function startTimer() {
  clearInterval(timerInterval);
  seconds = 0;
  timerInterval = setInterval(() => {
    seconds++;
    document.getElementById('timer').textContent = seconds + 's';
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

// --- 8. UPDATE UI STATS ---
function updateMoves() {
  document.getElementById('moves').textContent = moves;
}

function updatePairs() {
  document.getElementById('pairs').textContent = matchedPairs + ' / ' + EMOJIS.length;
}

// --- 9. END GAME (WIN!) ---
function endGame() {
  stopTimer();

  // Build win message with rating
  let rating = '';
  if (moves <= 12)      rating = '🌟 Perfect! Amazing memory!';
  else if (moves <= 18) rating = '😊 Great job! Well done!';
  else if (moves <= 26) rating = '👍 Good work! Keep practicing!';
  else                  rating = '💪 You did it! Try for fewer moves!';

  document.getElementById('modal-message').textContent =
    `You finished in ${moves} moves and ${seconds} seconds! ${rating}`;

  // Show modal
  setTimeout(() => {
    document.getElementById('modal').classList.add('show');
  }, 400);
}

// --- 10. RESET / NEW GAME ---
function resetGame() {
  // Hide modal
  document.getElementById('modal').classList.remove('show');

  // Reset state
  flipped = [];
  matchedPairs = 0;
  moves = 0;
  canFlip = true;

  // Reset UI
  document.getElementById('moves').textContent = '0';
  document.getElementById('pairs').textContent = '0 / ' + EMOJIS.length;
  document.getElementById('timer').textContent = '0s';

  // Recreate board
  createCards();

  // Restart timer
  startTimer();
}

// --- 11. BUTTON EVENT LISTENERS ---
document.getElementById('restartBtn').addEventListener('click', resetGame);
document.getElementById('playAgainBtn').addEventListener('click', resetGame);

// --- 12. START GAME ON PAGE LOAD ---
window.addEventListener('load', () => {
  createCards();
  startTimer();
});