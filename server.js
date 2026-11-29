const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

const HEROES = { /* скопируйте сюда объект HEROES из клиента */ };
const CARD_POOL = [ /* скопируйте сюда CARD_POOL из клиента */ ];

function shuffle(a) { for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }

function makeDeck(heroId) {
  let d = [];
  const deckIds = HEROES[heroId].cards;
  for(let i=0; i<40; i++) {
      const cardId = deckIds[i % deckIds.length];
      const baseCard = CARD_POOL.find(c => c.id === cardId);
      if(baseCard) d.push({...baseCard, uid:Math.random()});
  }
  return d;
}

let queue = [];
let nextPlayerId = 1;

wss.on('connection', (ws) => {
  const playerId = nextPlayerId++;
  let heroId = null;

  ws.on('message', (msg) => {
    const data = JSON.parse(msg);
    if (data.type === 'find_match') {
      heroId = data.heroId;
      if (queue.length > 0) {
        const opponent = queue.shift();
        const gameId = Math.random().toString(36).substring(2, 10);
        const firstTurn = Math.random() < 0.5;

        const deck1 = makeDeck(heroId);
        const deck2 = makeDeck(opponent.heroId);
        shuffle(deck1);
        shuffle(deck2);

        ws.send(JSON.stringify({
          type: 'match_found', playerId: playerId, heroId: heroId,
          opponentHeroId: opponent.heroId, firstTurn: firstTurn,
          deck: deck1, opponentDeck: deck2
        }));
        opponent.ws.send(JSON.stringify({
          type: 'match_found', playerId: opponent.playerId, heroId: opponent.heroId,
          opponentHeroId: heroId, firstTurn: !firstTurn,
          deck: deck2, opponentDeck: deck1
        }));

        ws.gameId = gameId; opponent.ws.gameId = gameId;
        ws.opponent = opponent.ws; opponent.ws.opponent = ws;

      } else {
        queue.push({ ws, playerId, heroId });
        ws.send(JSON.stringify({ type: 'in_queue' }));
      }
    } else if (data.type === 'player_action') {
      if (ws.opponent && ws.opponent.readyState === WebSocket.OPEN) {
        ws.opponent.send(JSON.stringify({ type: 'action', action: data.action }));
      }
    } else if (data.type === 'resign') {
        if (ws.opponent && ws.opponent.readyState === WebSocket.OPEN) {
            ws.opponent.send(JSON.stringify({ type: 'game_over', winner: ws.opponent.playerId }));
        }
    }
  });

  ws.on('close', () => {
    queue = queue.filter(p => p.ws !== ws);
    if (ws.opponent && ws.opponent.readyState === WebSocket.OPEN) {
      ws.opponent.send(JSON.stringify({ type: 'game_over', winner: ws.opponent.playerId }));
    }
  });
});

console.log('Сервер запущен на порту 8080');
