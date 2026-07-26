with open("src/App.tsx", "r", encoding="utf-8") as f:
    content = f.read()

old_sidebar_header = """      <Sidebar 
        currentUser={currentUser}
        currentView={currentView}
        setCurrentView={setCurrentView}
        onLogout={handleLogout}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Header 
          currentUser={currentUser}
          currentView={currentView}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          notifications={notifications}
        />"""

new_sidebar_header = """      <Sidebar 
        currentView={currentView}
        onNavigate={setCurrentView}
      />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Header 
          user={currentUser}
          onLogout={handleLogout}
          onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />"""

if old_sidebar_header in content:
    content = content.replace(old_sidebar_header, new_sidebar_header)
    with open("src/App.tsx", "w", encoding="utf-8") as f:
        f.write(content)
    print("Replaced Sidebar and Header props!")
else:
    print("Not found")
