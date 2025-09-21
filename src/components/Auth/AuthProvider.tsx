import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeDemoData } from '@/lib/demoUsers';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatar?: string;
  registrationDate: string;
  // Student specific fields
  studentId?: string;
  course?: string;
  phone?: string;
  year?: number;
  program?: string;
  // Admin specific fields
  adminId?: string;
  department?: string;
  roleLevel?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User> & { password: string }) => Promise<boolean>;
  isAuthenticated: boolean;
  users: User[];
  updateProfile: (userData: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Initialize demo data
    initializeDemoData();
    
    // Load users from localStorage
    const storedUsers = localStorage.getItem('attendanceSystemUsers');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }

    // Check for existing session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, []);

  const saveUsers = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('attendanceSystemUsers', JSON.stringify(updatedUsers));
  };

  const register = async (userData: Partial<User> & { password: string }): Promise<boolean> => {
    try {
      // Check if user already exists
      const existingUser = users.find(u => u.email === userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Check for duplicate student/admin ID
      if (userData.role === 'student' && userData.studentId) {
        const existingStudent = users.find(u => u.studentId === userData.studentId);
        if (existingStudent) {
          throw new Error('Student ID already exists');
        }
      }

      if (userData.role === 'admin' && userData.adminId) {
        const existingAdmin = users.find(u => u.adminId === userData.adminId);
        if (existingAdmin) {
          throw new Error('Admin ID already exists');
        }
      }

      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: userData.name || '',
        email: userData.email || '',
        role: userData.role || 'student',
        avatar: userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.name}`,
        registrationDate: new Date().toISOString(),
        studentId: userData.studentId,
        course: userData.course,
        phone: userData.phone,
        year: userData.year,
        program: userData.program,
        adminId: userData.adminId,
        department: userData.department,
        roleLevel: userData.roleLevel,
      };

      // Store password separately (in real app, this would be hashed)
      const passwords = JSON.parse(localStorage.getItem('userPasswords') || '{}');
      passwords[newUser.email] = userData.password;
      localStorage.setItem('userPasswords', JSON.stringify(passwords));

      const updatedUsers = [...users, newUser];
      saveUsers(updatedUsers);

      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const foundUser = users.find(u => u.email === email);
      if (!foundUser) {
        throw new Error('User not found');
      }

      // Check password (in real app, this would be properly hashed)
      const passwords = JSON.parse(localStorage.getItem('userPasswords') || '{}');
      if (passwords[email] !== password) {
        throw new Error('Invalid password');
      }

      setUser(foundUser);
      setIsAuthenticated(true);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));

      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  const updateProfile = async (userData: Partial<User>): Promise<boolean> => {
    try {
      if (!user) return false;

      const updatedUser = { ...user, ...userData };
      const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
      
      saveUsers(updatedUsers);
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));

      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    isAuthenticated,
    users,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};