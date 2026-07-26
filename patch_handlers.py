import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace createHandler block
old_handler = """const createHandler = (setFunc: any) => ({
    save: (item: any) => setFunc((prev: any[]) => {
      if (item.id) return prev.map(i => i.id === item.id ? item : i);
      return [...prev, { ...item, id: Date.now().toString() }];
    }),
    delete: (id: string) => setFunc((prev: any[]) => prev.filter(i => i.id !== id))
  });

  const employeeHandler = createHandler(setEmployees);
  const taskHandler = createHandler(setTasks);
  const leaveHandler = createHandler(setLeaves);
  const locationHandler = createHandler(setLocations);
  const integrationHandler = createHandler(setIntegrations);
  const claimHandler = createHandler(setClaims);
  const ticketHandler = createHandler(setTickets);
  const roleHandler = createHandler(setRoles);"""

new_handler = """const createDbHandler = (tableName: string, setFunc: any) => ({
    save: async (item: any) => {
      let newItem = { ...item };
      if (!newItem.id) {
        newItem.id = Date.now().toString();
        const { error } = await supabase.from(tableName).insert([newItem]);
        if (!error) {
          setFunc((prev: any[]) => [...prev, newItem]);
          addNotification('Saved successfully', 'success');
        } else {
          addNotification('Failed to save', 'error');
        }
      } else {
        const { error } = await supabase.from(tableName).update(newItem).eq('id', newItem.id);
        if (!error) {
          setFunc((prev: any[]) => prev.map(i => i.id === newItem.id ? newItem : i));
          addNotification('Updated successfully', 'success');
        } else {
          addNotification('Failed to update', 'error');
        }
      }
    },
    delete: async (id: string) => {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
      if (!error) {
        setFunc((prev: any[]) => prev.filter(i => i.id !== id));
        addNotification('Deleted successfully', 'info');
      } else {
        addNotification('Failed to delete', 'error');
      }
    }
  });

  const employeeHandler = createDbHandler('profiles', setEmployees);
  const taskHandler = createDbHandler('tasks', setTasks);
  const leaveHandler = createDbHandler('leaves', setLeaves);
  const locationHandler = createDbHandler('work_locations', setLocations);
  const integrationHandler = createDbHandler('integrations', setIntegrations);
  const claimHandler = createDbHandler('claims', setClaims);
  const ticketHandler = createDbHandler('tickets', setTickets);

  const roleHandler = {
    save: async (item: any) => {
      const name = item.name || item;
      const { error } = await supabase.from('roles').insert([{ id: Date.now().toString(), name }]);
      if (!error) {
        setRoles(prev => [...prev, name]);
        addNotification('Role added', 'success');
      } else addNotification('Failed to add role', 'error');
    },
    delete: async (name: string) => {
      const { error } = await supabase.from('roles').delete().eq('name', name);
      if (!error) {
        setRoles(prev => prev.filter((r: string) => r !== name));
        addNotification('Role deleted', 'info');
      } else addNotification('Failed to delete role', 'error');
    }
  };"""

content = content.replace(old_handler, new_handler)

# Replace Teams block
old_teams = """      case 'Teams':
        return <GenericView title="Team Management" data={teams.map(t => ({ id: t, name: t }))} schema={teamSchema} onSave={(item) => {
          if (teams.includes(item.name)) return;
          setTeams(prev => [...prev, item.name]);
          addNotification('Team added', 'success');
        }} onDelete={(id) => {
          setTeams(prev => prev.filter(t => t !== id));
          addNotification('Team deleted', 'info');
        }} />;"""

new_teams = """      case 'Teams':
        return <GenericView title="Team Management" data={teams.map(t => ({ id: t, name: t }))} schema={teamSchema} onSave={async (item) => {
          if (teams.includes(item.name)) return;
          const { error } = await supabase.from('teams').insert([{ id: Date.now().toString(), name: item.name }]);
          if (!error) {
            setTeams(prev => [...prev, item.name]);
            addNotification('Team added', 'success');
          } else addNotification('Failed to add team', 'error');
        }} onDelete={async (id) => {
          const { error } = await supabase.from('teams').delete().eq('name', id);
          if (!error) {
            setTeams(prev => prev.filter((t: string) => t !== id));
            addNotification('Team deleted', 'info');
          } else addNotification('Failed to delete team', 'error');
        }} />;"""

content = content.replace(old_teams, new_teams)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched App.tsx")
