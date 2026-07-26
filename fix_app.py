with open("src/App.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Add import
if "import LiveTracking " not in content:
    content = content.replace("import FaceAttendance from './components/FaceAttendance';",
                              "import FaceAttendance from './components/FaceAttendance';\nimport LiveTracking from './components/LiveTracking';")

# 2. Add case for Live Tracking
live_tracking_case = """      case 'Live Tracking':
        return <LiveTracking currentUser={currentUser} />;
"""
if "case 'Live Tracking':" not in content:
    content = content.replace("      case 'Teams':", live_tracking_case + "      case 'Teams':")

# 3. Remove Debug console button
import re
content = re.sub(r'\{/\* Developer Error View Toggle.*?</button>\s*</div>', '', content, flags=re.DOTALL)

with open("src/App.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Live Tracking fixed")
