import os

files_to_patch = ['src/components/ChatSystem.tsx', 'src/components/DigitalTwinChat.tsx']
for path in files_to_patch:
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = content.replace(".from('messages')", ".from('chat_messages')").replace('.from("messages")', ".from('chat_messages')")
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f'Patched {path}')
