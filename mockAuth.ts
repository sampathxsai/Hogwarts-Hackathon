// Mock authentication system for demo mode
// This allows the app to work without Supabase connection

interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'faculty' | 'admin';
}

interface StoredUser extends User {
  password: string;
}

const STORAGE_KEY = 'eduschedule_users';
const SESSION_KEY = 'eduschedule_session';

// Initialize with demo accounts
const initializeDemoAccounts = () => {
  const demoAccounts: StoredUser[] = [
    {
      id: 'demo-student-1',
      email: 'student@edu.com',
      password: 'password',
      name: 'Demo Student',
      role: 'student'
    },
    {
      id: 'demo-faculty-1',
      email: 'faculty@edu.com',
      password: 'password',
      name: 'Demo Faculty',
      role: 'faculty'
    },
    {
      id: 'demo-admin-1',
      email: 'admin@edu.com',
      password: 'password',
      name: 'Demo Admin',
      role: 'admin'
    }
  ];

  const existingUsers = localStorage.getItem(STORAGE_KEY);
  if (!existingUsers) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoAccounts));
  }
};

// Get all users from localStorage
const getUsers = (): StoredUser[] => {
  const users = localStorage.getItem(STORAGE_KEY);
  return users ? JSON.parse(users) : [];
};

// Save users to localStorage
const saveUsers = (users: StoredUser[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
};

// Clear all stored data
export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SESSION_KEY);
  initializeDemoAccounts();
};

// Initialize on load
initializeDemoAccounts();

// Login function
export const mockLogin = async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  // Save session
  const sessionUser: User = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
};

// Signup function
export const mockSignup = async (
  email: string,
  password: string,
  role: 'student' | 'faculty' | 'admin',
  name: string
): Promise<{ success: boolean; user?: User; error?: string }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const users = getUsers();
  
  // Check if user already exists
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'An account with this email already exists' };
  }

  // Create new user
  const newUser: StoredUser = {
    id: `user-${Date.now()}`,
    email: email.toLowerCase(),
    password,
    name,
    role
  };

  users.push(newUser);
  saveUsers(users);

  // Save session
  const sessionUser: User = {
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
};

// Get current session
export const mockGetSession = (): User | null => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

// Logout
export const mockLogout = () => {
  localStorage.removeItem(SESSION_KEY);
};

// Check if we should use mock mode (when Supabase is not available)
export const shouldUseMockMode = async (): Promise<boolean> => {
  return true; // Always use mock mode for reliability
};
