with open('server.js', 'r', encoding='utf-8') as f:
    content = f.read()
    start = content.find('app.post("/api/query"')
    end = content.find('// Offline Tracker Cron Job', start)
    if end == -1: end = start + 3000
    print(content[start:end])
