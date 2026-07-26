import re

with open(r'C:\Users\DELL\Desktop\app.txt', 'r', encoding='utf-8') as f:
    lines = f.readlines()

stack = []
for i, line in enumerate(lines):
    # simple heuristic: just check last char or look for typical blocks
    l = line.split('//')[0]
    
    # remove strings
    l = re.sub(r'\"(.*?)\"', '', l)
    l = re.sub(r'\'(.*?)\'', '', l)
    l = re.sub(r'\`(.*?)\`', '', l)
    
    for j, c in enumerate(l):
        if c == '{':
            stack.append(i+1)
        elif c == '}':
            if stack:
                stack.pop()
            else:
                print(f"Extra closing brace at {i+1}")

print(f'Unclosed at lines: {stack}')
