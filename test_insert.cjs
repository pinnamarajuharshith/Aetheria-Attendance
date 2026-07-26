process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
(async () => {
    try {
        const res = await fetch('https://localhost:5173/api/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'insert',
                table: 'messages',
                insertData: {
                    id: '123',
                    sender_id: 'eve@example.com',
                    receiver_id: 'bob@example.com',
                    content: 'Hello'
                }
            })
        });
        const text = await res.text();
        console.log(res.status, text);
    } catch (e) {
        console.error(e);
    }
})();
