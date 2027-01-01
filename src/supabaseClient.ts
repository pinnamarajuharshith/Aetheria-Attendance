// Mock Supabase Client mapping directly to local server.js
// using the local JSON File DB in digital twin attendance/database
import { resetDemoData } from './demoMock';

// Use relative path in browser so Vite proxy handles it and prevents mobile certificate drops
const API_BASE_URL = '';

class MockSupabaseQueryBuilder {
  private table: string;
  private filters: any[] = [];
  private orderConfig: any = null;
  private isSingle: boolean = false;
  private action: string = 'select';
  private insertData: any = null;
  private updateData: any = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns?: string) {
    if (this.action !== 'insert' && this.action !== 'update') {
      this.action = 'select';
    }
    return this;
  }

  insert(data: any) {
    this.action = 'insert';
    this.insertData = Array.isArray(data) ? data : [data];
    return this;
  }

  upsert(data: any) {
    this.action = 'update';
    this.updateData = data;
    return this;
  }

  update(data: any) {
    this.action = 'update';
    this.updateData = data;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  is(column: string, value: any) {
    this.filters.push({ column, operator: 'is', value });
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push({ column, operator: 'gte', value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ column, operator: 'neq', value });
    return this;
  }

  lte(column: string, value: any) {
    this.filters.push({ column, operator: 'lte', value });
    return this;
  }

  or(query: string) {
    this.filters.push({ column: '', operator: 'or', value: query });
    return this;
  }

  in(column: string, value: any[]) {
    this.filters.push({ column, operator: 'in', value });
    return this;
  }

  ilike(column: string, value: string) {
    this.filters.push({ column, operator: 'ilike', value });
    return this;
  }

  contains(column: string, value: any[]) {
    this.filters.push({ column, operator: 'contains', value });
    return this;
  }

  order(column: string, config: any) {
    this.orderConfig = { column, ...config };
    return this;
  }

  limit(count: number) {
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  maybeSingle() {
    this.isSingle = true;
    return this;
  }

  async execute() {
    try {
      let userContext = null;
      try {
        const u = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
        if (u) userContext = JSON.parse(u);
      } catch (e) {}

      const res = await fetch(`${API_BASE_URL}/api/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: this.table,
          action: this.action,
          filters: this.filters,
          order: this.orderConfig,
          single: this.isSingle,
          insertData: this.insertData,
          updateData: this.updateData,
          context: userContext
        })
      });
      const text = await res.text();
      try {
        return text ? JSON.parse(text) : { data: null, error: null };
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError, 'Raw response:', text);
        return { data: null, error: parseError };
      }
    } catch (error: any) {
      console.error('MockSupabase Error:', error);
      return { data: null, error };
    }
  }

  then(resolve: any, reject: any) {
    return this.execute().then(resolve, reject);
  }
}

const mockAuth = {
  signInWithPassword: async ({ email, password }: any) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const text = await res.text();
      try {
        const parsed = text ? JSON.parse(text) : { data: null, error: null };
        if (parsed.data && parsed.data.user) {
          localStorage.setItem('mock_supabase_user', JSON.stringify(parsed.data.user));
        }
        return parsed;
      } catch (parseError) {
        console.error('JSON Parse Error in login:', parseError, 'Raw response:', text);
        return { data: null, error: parseError };
      }
    } catch (error) {
      return { data: null, error };
    }
  },
  signUp: async ({ email, password }: any) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const text = await res.text();
      try {
        return text ? JSON.parse(text) : { data: null, error: null };
      } catch (parseError) {
        return { data: null, error: parseError };
      }
    } catch (error) {
      return { data: null, error };
    }
  },
  getUser: async () => {
    const userStr = localStorage.getItem('mock_supabase_user');
    if (userStr) {
      try {
        return { data: { user: JSON.parse(userStr) }, error: null };
      } catch (e) {
        return { data: { user: null }, error: null };
      }
    }
    return { data: { user: null }, error: null };
  },
  getSession: async () => {
    const userStr = localStorage.getItem('mock_supabase_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        return { data: { session: { user } }, error: null };
      } catch (e) {
        return { data: { session: null }, error: null };
      }
    }
    return { data: { session: null }, error: null };
  },
  signOut: async () => {
    resetDemoData({ reload: true });
    return { error: null };
  },
  resetPasswordForEmail: async () => ({ error: null }),
  updateUser: async ({ password, ...attributes }: any) => {
    try {
      let userContext = null;
      try {
        const u = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
        if (u) userContext = JSON.parse(u);
        if (!userContext) {
          const mockU = typeof window !== 'undefined' ? localStorage.getItem('mock_supabase_user') : null;
          if (mockU) userContext = JSON.parse(mockU);
        }
      } catch (e) {}

      if (!userContext || !userContext.email) {
        return { data: null, error: new Error('No active user session found to update password.') };
      }

      if (password) {
        const res = await fetch(`${API_BASE_URL}/api/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            table: 'profiles',
            action: 'update',
            updateData: { password: password },
            filters: [{ column: 'email', operator: 'eq', value: userContext.email }],
            context: userContext
          })
        });
        const text = await res.text();
        try {
          const parsed = text ? JSON.parse(text) : { data: null, error: null };
          if (parsed.error) return { data: null, error: parsed.error };
        } catch (parseError) {
          return { data: null, error: parseError };
        }
      }
      return { data: { user: userContext }, error: null };
    } catch (error: any) {
      console.error('updateUser error:', error);
      return { data: null, error };
    }
  },
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  admin: {
    listUsers: async () => ({ data: { users: [] }, error: null }),
    updateUserById: async () => ({ error: null }),
    createUser: async () => ({ data: { user: { id: 'mock-id-' + Date.now() } }, error: null }),
    deleteUser: async () => ({ error: null })
  }
};

export const supabase = {
  from: (table: string) => new MockSupabaseQueryBuilder(table) as any,
  auth: mockAuth,
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: any) => ({ error: null }),
      getPublicUrl: (path: string) => ({ data: { publicUrl: `https://mock-storage.local/${bucket}/${path}` } }),
      remove: async (paths: string[]) => ({ error: null })
    })
  },
  channel: (name: string) => {
    const channelMock: any = {
      on: () => channelMock,
      subscribe: () => ({ unsubscribe: () => {} })
    };
    return channelMock;
  },
  removeChannel: (channel: any) => {}
};

export const supabaseAdmin = supabase;
