process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
fetch('https://localhost:3001/api/query', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ table: 'leaves', action: 'select' })
}).then(res => res.text()).then(console.log).catch(console.error);
