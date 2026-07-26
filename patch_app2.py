import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix currentUser init
content = content.replace(
    "useState<UserProfile>({\nname: '', email: '', role: '', phone: '', company: '', avatar: ''\n});",
    "useState<UserProfile>({\nid: '', name: '', email: '', role: '', phone: '', company: '', avatar: ''\n});"
)

# Fix chatUsers mapping
content = content.replace(
    "const chatUsers = employees.map(u => ({\nname: u.name,",
    "const chatUsers = employees.map(u => ({\nid: u.id || '',\nname: u.name,"
)

# Fix Warning 2345
content = content.replace(
    "addNotification('Warning: Worked less than 6 hours. Marked as Half-Day.', 'warning');",
    "addNotification('Warning: Worked less than 6 hours. Marked as Half-Day.', 'error');"
)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Patched App.tsx')
