import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add missing state
if 'const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);' not in content:
    content = content.replace('const [isLoggedIn, setIsLoggedIn] = useState(false);', 
                              'const [isLoggedIn, setIsLoggedIn] = useState(false);\n  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);')

# Fix UserProfile initial state (missing id)
content = content.replace(
    "const [currentUser, setCurrentUser] = useState<UserProfile>({\n    name: '', email: '', role: '', phone: '', company: '', avatar: ''\n  });",
    "const [currentUser, setCurrentUser] = useState<UserProfile>({\n    id: '', name: '', email: '', role: '', phone: '', company: '', avatar: ''\n  });"
)

# Fix FieldSchema missing name (Schema keys had 'key' instead of 'name')
content = content.replace("key: '", "name: '")

# Fix FaceAttendance import
if 'import FaceAttendance ' not in content:
    content = content.replace("import FaceRegistration from './components/FaceRegistration';",
                              "import FaceRegistration from './components/FaceRegistration';\nimport FaceAttendance from './components/FaceAttendance';")

# Fix duplicate handleAdminPasswordUpdate
# It might be in the schemas_and_handlers block we added, and also further down. Let's remove the one in our block.
content = content.replace("const handleAdminPasswordUpdate = async () => {};\n", "")

# Add missing office property for UserProfile dummy if it was missing?
# We'll fix it if needed later.

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print('Fixed some initial errors')
