with open('src/components/DocumentDesigner.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()
    for i, line in enumerate(lines):
        if 'handleDownload' in line or 'generate' in line.lower() or 'pdf' in line.lower() or 'print' in line.lower() or 'html2canvas' in line.lower() or 'jspdf' in line.lower():
            if 'import' not in line:
                print(f'{i+1}: {line.strip()}')
