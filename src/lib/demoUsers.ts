// Demo users for testing the authentication system
export const demoUsers = [
  {
    id: 'demo-student-1',
    name: 'John Smith',
    email: 'student@demo.com',
    role: 'student' as const,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    registrationDate: '2024-01-15T10:00:00Z',
    studentId: 'STU001',
    course: 'Computer Science 101',
    phone: '+1-555-0123',
    year: 2,
    program: 'Computer Science'
  },
  {
    id: 'demo-admin-1',
    name: 'Dr. Sarah Johnson',
    email: 'admin@demo.com',
    role: 'admin' as const,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    registrationDate: '2024-01-10T09:00:00Z',
    adminId: 'ADM001',
    department: 'Computer Science',
    phone: '+1-555-0456',
    roleLevel: 'professor'
  }
];

export const demoPasswords = {
  'student@demo.com': 'demo123',
  'admin@demo.com': 'admin123'
};

// Initialize demo data in localStorage if not exists
export const initializeDemoData = () => {
  const existingUsers = localStorage.getItem('attendanceSystemUsers');
  const existingPasswords = localStorage.getItem('userPasswords');
  
  if (!existingUsers) {
    localStorage.setItem('attendanceSystemUsers', JSON.stringify(demoUsers));
  }
  
  if (!existingPasswords) {
    localStorage.setItem('userPasswords', JSON.stringify(demoPasswords));
  }
};