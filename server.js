const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

const CARD_POOL = [
  { id:'worm', name:'Червь', cost:1, atk:1, hp:2, art:'🪱', desc:'', taunt:false, death:null },
  { id:'bat', name:'Мышь', cost:1, atk:2, hp:1, art:'🦇', desc:'', taunt:false, death:null },
  { id:'rat', name:'Крыса', cost:1, atk:1, hp:1, art:'🐀', desc:'Яд', taunt:false, poison:true, death:null },
  { id:'spirit', name:'Дух', cost:2, atk:3, hp:1, art:'👻', desc:'', taunt:false, death:null },
  { id:'golem', name:'Голем', cost:2, atk:2, hp:4, art:'🗿', desc:'Провокация', taunt:true, death:null },
  { id:'slime', name:'Слизь', cost:2, atk:1, hp:3, art:'🟢', desc:'Яд при смерти', taunt:false, death:'poison_all' },
  { id:'archer', name:'Лучник', cost:2, atk:2, hp:2, art:'🏹', desc:'', taunt:false, death:null },
  { id:'imp', name:'Бес', cost:2, atk:3, hp:2, art:'👺', desc:'', taunt:false, death:null },
  { id:'skeleton', name:'Скелет', cost:2, atk:2, hp:2, art:'💀', desc:'', taunt:false, death:null },
  { id:'knight', name:'Рыцарь', cost:3, atk:3, hp:4, art:'⚔️', desc:'', taunt:false, death:null },
  { id:'witch', name:'Ведьма', cost:3, atk:2, hp:4, art:'🧙‍♀️', desc:'', taunt:false, death:null },
  { id:'bomber', name:'Бомбардир', cost:3, atk:2, hp:3, art:'💣', desc:'3 урона при смерти', taunt:false, death:'damage_all_3' },
  { id:'serpent', name:'Змей', cost:3, atk:4, hp:3, art:'🐍', desc:'Яд', taunt:false, poison:true, death:null },
  { id:'priest', name:'Жрец', cost:3, atk:1, hp:5, art:'⛪', desc:'', taunt:false, death:null },
  { id:'ogre', name:'Огр', cost:3, atk:5, hp:2, art:'👹', desc:'', taunt:false, death:null },
  { id:'beast', name:'Зверь', cost:4, atk:5, hp:4, art:'🐗', desc:'', taunt:false, death:null },
  { id:'demon', name:'Демон', cost:4, atk:6, hp:2, art:'😈', desc:'', taunt:false, death:null },
  { id:'gargoyle', name:'Гаргулья', cost:4, atk:3, hp:5, art:'🗿', desc:'Провокация', taunt:true, death:null },
  { id:'elemental', name:'Элементаль', cost:4, atk:4, hp:4, art:'🔥', desc:'', taunt:false, death:null },
  { id:'ghoul', name:'Упырь', cost:4, atk:3, hp:3, art:'🧟', desc:'Яд', taunt:false, poison:true, death:null },
  { id:'titan', name:'Титан', cost:5, atk:6, hp:6, art:'💀', desc:'Провокация', taunt:true, death:null },
  { id:'litch', name:'Лич', cost:5, atk:4, hp:4, art:'🧟', desc:'3 урона при смерти', taunt:false, death:'damage_all_3' },
  { id:'hydra', name:'Гидра', cost:5, atk:5, hp:5, art:'🐉', desc:'', taunt:false, death:null },
  { id:'angel', name:'Ангел', cost:6, atk:5, hp:6, art:'👼', desc:'', taunt:false, death:null },
  { id:'dragon', name:'Дракон', cost:6, atk:8, hp:8, art:'🐉', desc:'', taunt:false, death:null },
  { id:'demon_lord', name:'Владыка Демонов', cost:7, atk:7, hp:7, art:'👿', desc:'', taunt:false, death:null },
  { id:'void', name:'Пустота', cost:7, atk:9, hp:9, art:'🌑', desc:'Провокация', taunt:true, death:null },
  { id:'deathwing', name:'Смертокрыл', cost:8, atk:10, hp:10, art:'🐲', desc:'Провокация', taunt:true, death:null },
  { id:'wisp', name:'Огонек', cost:0, atk:1, hp:1, art:'✨', desc:'', taunt:false, death:null },
  { id:'murloc', name:'Мурлок', cost:1, atk:1, hp:1, art:'🐟', desc:'', taunt:false, death:null },
  { id:'pirate', name:'Пират', cost:2, atk:3, hp:1, art:'🏴‍☠️', desc:'', taunt:false, death:null },
  { id:'ninja', name:'Ниндзя', cost:3, atk:4, hp:2, art:'🥷', desc:'', taunt:false, death:null },
  { id:'mech', name:'Мех', cost:4, atk:4, hp:5, art:'🤖', desc:'Провокация', taunt:true, death:null },
  { id:'alien', name:'Чужой', cost:5, atk:6, hp:3, art:'👽', desc:'Яд', taunt:false, poison:true, death:null },
  { id:'god', name:'Бог', cost:10, atk:12, hp:12, art:'🌟', desc:'Провокация', taunt:true, death:null }
];

const HEROES = {
  shade: { name: 'Шепот', icon: '🧙‍♀️', desc: 'Наносит 2 урона.', power: 'damage', val: 2, cards: ['worm','bat','rat','spirit','witch','bomber','titan','dragon','imp','demon'] },
  knight: { name: 'Рыцарь', icon: '🛡️', desc: 'Дает 3 брони.', power: 'armor', val: 3, cards: ['golem','knight','titan','beast','worm','bat','slime','serpent','archer','mech'] },
  healer: { name: 'Жрица', icon: '✨', desc: 'Лечит на 3 HP.', power: 'heal', val: 3, cards: ['slime','spirit','witch','golem','rat','bat','bomber','knight','angel','priest'] },
  beast: { name: 'Зверь', icon: '🐺', desc: 'Дает +2 атаки.', power: 'buff', val: 2, cards: ['beast','serpent','bat','rat','worm','spirit','dragon','slime','hydra','ogre'] },
  necro: { name: 'Некромант', icon: '💀', desc: 'Призывает скелета.', power: 'summon', val: 1, cards: ['spirit','worm','rat','slime','bomber','titan','dragon','witch','skeleton','ghoul','litch'] }
};

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeDeck(heroId) {
  const ids = HEROES[heroId].cards;
  let deck = [];
  for (let i = 0; i < 40; i++) {
    const cardId = ids[i % ids.length];
    const card = CARD_POOL.find(c => c.id === cardId);
    if (card) deck.push({ ...card, uid: Math.random() });
  }
  return deck;
}

let queue = [];
let matches = {};

wss.on('connection', (ws) => {
  console.log('Новое подключение');
  ws.matchId = null;

  ws.on('message', (msg) => { 
    console.log('Получено сообщение:', msg.toString());
    try {
      const data = JSON.parse(msg);
      if (data.type === 'find_match') {
        console.log('Запрос на матч от героя:', data.heroId);
        if (queue.length > 0) {
          const opponent = queue.shift();
          const firstTurn = Math.random() < 0.5;
          const matchId = Math.random().toString(36).substr(2, 9);
          ws.matchId = matchId;
          opponent.matchId = matchId;
          matches[matchId] = [ws, opponent];

          const deck1 = shuffle(makeDeck(data.heroId));
          const deck2 = shuffle(makeDeck(opponent.heroId));

          ws.send(JSON.stringify({ type: 'match_found', playerId: 1, heroId: data.heroId, opponentHeroId: opponent.heroId, firstTurn, deck: deck1, opponentDeck: deck2 }));
          opponent.send(JSON.stringify({ type: 'match_found', playerId: 2, heroId: opponent.heroId, opponentHeroId: data.heroId, firstTurn: !firstTurn, deck: deck2, opponentDeck: deck1 }));
          console.log('Матч создан');
        } else {
          queue.push(ws);
          ws.heroId = data.heroId;
          console.log('Игрок добавлен в очередь');
        }
      } else if (data.type === 'player_action') {
        if (ws.matchId && matches[ws.matchId]) {
          const [p1, p2] = matches[ws.matchId];
          const opponent = (p1 === ws) ? p2 : p1;
          if (opponent && opponent.readyState === WebSocket.OPEN) {
            opponent.send(JSON.stringify({ type: 'action', action: data.action }));
          }
        }
      } else if (data.type === 'game_over') {
        if (ws.matchId && matches[ws.matchId]) {
          const [p1, p2] = matches[ws.matchId];
          const opponent = (p1 === ws) ? p2 : p1;
          if (opponent && opponent.readyState === WebSocket.OPEN) {
            opponent.send(JSON.stringify({ type: 'game_over', winner: data.winner }));
          }
        }
          delete matches[ws.matchId];
          ws.matchId = null;
          opponent.matchId = null;
        }
      }
      } else if (data.type === 'chat') {
        // Пересылаем сообщение чата оппоненту
        if (ws.matchId && matches[ws.matchId]) {
          const [p1, p2] = matches[ws.matchId];
          const opponent = (p1 === ws) ? p2 : p1;
          if (opponent && opponent.readyState === WebSocket.OPEN) {
            opponent.send(JSON.stringify({ type: 'chat', text: data.text }));
          }
        }
    } catch (e) {
      console.log('Ошибка парсинга:', e.message);
    }
  });

  ws.on('close', () => {
    console.log('Подключение закрыто');
    if (ws.matchId && matches[ws.matchId]) {
      const [p1, p2] = matches[ws.matchId];
      const opponent = (p1 === ws) ? p2 : p1;
      if (opponent && opponent.readyState === WebSocket.OPEN) {
        opponent.send(JSON.stringify({ type: 'game_over', winner: 2 }));
      }
      delete matches[ws.matchId];
    }
    const idx = queue.indexOf(ws);
    if (idx !== -1) queue.splice(idx, 1);
  });
});

console.log('Сервер запущен');
