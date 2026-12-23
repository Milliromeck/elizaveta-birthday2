const answer = (statusCode, ok) => ({
  statusCode,
  headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},
  body: JSON.stringify({ok})
});
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return answer(405,false);
  if (!event.body || event.body.length > 15000 || event.isBase64Encoded) return answer(400,false);
  let body;
  try { body = JSON.parse(event.body); } catch { return answer(400,false); }
  if (!body || typeof body !== 'object') return answer(400,false);
  if (body.website) return answer(400,false);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const attendance = body.attendance;
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
  if (!name || name.length > 100 || comment.length > 1000 ||
      !['Да, буду!','Пока не знаю','Не смогу'].includes(attendance)) return answer(400,false);
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return answer(503,false);
  try {
    const response = await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:chat,text:'🎀 Новый ответ на приглашение Елизаветы\n\nИмя: '+name+'\nОтвет: '+attendance+'\nКомментарий: '+(comment||'—'),link_preview_options:{is_disabled:true}}),
      signal:AbortSignal.timeout(7000)
    });
    const data = await response.json();
    return response.ok && data.ok ? answer(200,true) : answer(502,false);
  } catch { return answer(502,false); }
};
