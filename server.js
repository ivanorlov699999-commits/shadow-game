const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

let queue = [];

wss.on('connection', (ws) => {
  console.log('Новое подключение');

  // Удаляем из очереди все предыдущие сокеты этого же пользователя (по IP или просто все старые)
  // Для простоты очищаем очередь при каждом новом подключении (если она не пуста, удаляем всех кроме нового)
  // Но лучше удалять только сокеты, которые уже закрыты
  // Для надежности просто очистим всю очередь каждый раз:
  queue = [];

  ws.on('message', (msg) => {
    console.log('Получено сообщение:', msg.toString());
    try {
      const data = JSON.parse(msg);
      if (data.type === 'find_match') {
        console.log('Запрос на матч от героя:', data.heroId);
        if (queue.length > 0) {
          const opponent = queue.shift();
          const firstTurn = Math.random() < 0.5;
          ws.send(JSON.stringify({
            type: 'match_found',
            playerId: 1,
            heroId: data.heroId,
            opponentHeroId: opponent.heroId,
            firstTurn: firstTurn,
            deck: [],
            opponentDeck: []
          }));
          opponent.send(JSON.stringify({
            type: 'match_found',
            playerId: 2,
            heroId: opponent.heroId,
            opponentHeroId: data.heroId,
            firstTurn: !firstTurn,
            deck: [],
            opponentDeck: []
          }));
          console.log('Матч создан');
        } else {
          queue.push(ws);
          ws.heroId = data.heroId;
          console.log('Игрок добавлен в очередь');
        }
      } else if (data.type === 'player_action') {
        // Пересылаем оппоненту
        if (ws.opponent && ws.opponent.readyState === WebSocket.OPEN) {
          ws.opponent.send(JSON.stringify({ type: 'action', action: data.action }));
        }
      }
    } catch (e) {
      console.log('Ошибка парсинга:', e.message);
    }
  });

  ws.on('close', () => {
    console.log('Подключение закрыто');
    const idx = queue.indexOf(ws);
    if (idx !== -1) queue.splice(idx, 1);
  });
});

console.log('Сервер запущен');
