with open("src/App.tsx", "r", encoding="utf-8") as f:
    content = f.read()

schemas = ['employeeSchema', 'teamSchema', 'taskSchema', 'leaveSchema', 'locationSchema', 'integrationSchema', 'claimSchema', 'ticketSchema']

for schema in schemas:
    # find where schema is defined and add `as any` at the end of the array
    # e.g. const employeeSchema = [...]
    import re
    # We'll just replace `];` with `] as any;` for lines starting with `  const <schema> = `
    content = re.sub(rf"(const {schema} = \[.*?\]);", r"\1 as any;", content)

with open("src/App.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Added as any to schemas")
