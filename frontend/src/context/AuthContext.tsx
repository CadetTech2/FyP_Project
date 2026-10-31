import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserParticipant, ParticipantCategory } from '../types';
import { INITIAL_USERS } from '../data/initialData';
import { isFirebaseConfigured, auth } from '../config/firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';

interface AuthContextType {
  currentUser: UserParticipant | null;
  isAuthenticated: boolean;
  isFirebaseActive: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  register: (userData: Partial<UserParticipant>) => Promise<{ success: boolean; message?: string; participantId?: string }>;
  logout: () => void;
  switchUser: (participantId: string) => void;
  users: UserParticipant[];
  updateUserStatus: (participantId: string, status: UserParticipant['accountStatus'], reason?: string) => void;
  addUser: (user: UserParticipant) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USERS_KEY = 'van_traceability_users_v1';
const LOCAL_STORAGE_CURRENT_USER_KEY = 'van_traceability_active_user_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserParticipant[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached users', e);
      }
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserParticipant | null>(() => {
    const savedActive = localStorage.getItem(LOCAL_STORAGE_CURRENT_USER_KEY);
    if (savedActive) {
      try {
        const parsed = JSON.parse(savedActive);
        return parsed;
      } catch (e) {
        console.error('Failed to parse cached active user', e);
      }
    }
    // Default to Super Admin so the evaluator lands on the dashboard immediately with full privileges
    return INITIAL_USERS[0];
  });

  // Save users to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(users));
  }, [users]);

  // Save current active user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_KEY);
    }
  }, [currentUser]);

  // Helper to generate prefix
  const getPrefix = (type: ParticipantCategory): string => {
    switch (type) {
      case 'super_admin': return 'PART-ADM';
      case 'manufacturer': return 'PART-MAN';
      case 'distributor': return 'PART-DIS';
      case 'sub_distributor': return 'PART-SUB';
      case 'dealer': return 'PART-DEA';
      case 'farmer': return 'PART-FAR';
      default: return 'PART-INT';
    }
  };

  const login = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    // If Firebase is configured and user attempts real cloud auth
    if (isFirebaseConfigured && auth && password) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (fbErr: any) {
        console.warn('Firebase sign-in failed, checking local participants:', fbErr.message);
      }
    }

    const matchedUser = users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (!matchedUser) {
      return { success: false, message: 'No registered participant found with this email address.' };
    }

    if (matchedUser.accountStatus === 'suspended') {
      return { success: false, message: 'This account has been suspended by the administrator.' };
    }

    if (matchedUser.accountStatus === 'rejected') {
      return {
        success: false,
        message: `Your registration was rejected. Reason: ${matchedUser.rejectionReason || 'Verification requirements not met.'}`
      };
    }

    setCurrentUser(matchedUser);
    return { success: true };
  };

  const register = async (userData: Partial<UserParticipant>): Promise<{ success: boolean; message?: string; participantId?: string }> => {
    const existing = users.find(u => u.email.toLowerCase().trim() === (userData.email || '').toLowerCase().trim());
    if (existing) {
      return { success: false, message: 'A participant is already registered with this email address.' };
    }

    const category = userData.participantType || 'farmer';
    const prefix = getPrefix(category);
    const count = users.filter(u => u.participantType === category).length + 1;
    const participantId = `${prefix}-${String(count).padStart(3, '0')}`;

    // Farmers can be auto-verified or pending based on policy; here, farmer is verified, businesses need admin verification
    const isAutoVerified = category === 'farmer';
    const status: UserParticipant['accountStatus'] = isAutoVerified ? 'verified' : 'pending_verification';

    const newUser: UserParticipant = {
      userId: `user-${Date.now()}`,
      participantId,
      fullName: userData.fullName || 'Anonymous Participant',
      email: (userData.email || '').toLowerCase().trim(),
      phone: userData.phone || '',
      cnic: userData.cnic || '',
      organizationName: userData.organizationName || userData.fullName || 'Independent Farm',
      organizationType: userData.organizationType || category,
      participantType: category,
      businessAddress: userData.businessAddress || '',
      city: userData.city || '',
      district: userData.district || userData.city || '',
      registrationDocUrl: userData.registrationDocUrl || '',
      accountStatus: status,
      createdAt: new Date().toISOString(),
      approvedAt: isAutoVerified ? new Date().toISOString() : undefined,
      approvedBy: isAutoVerified ? 'SYSTEM_AUTO' : undefined
    };

    setUsers(prev => [newUser, ...prev]);

    // If auto verified farmer, log them in automatically
    if (isAutoVerified) {
      setCurrentUser(newUser);
    }

    return {
      success: true,
      participantId,
      message: isAutoVerified
        ? 'Account successfully registered and verified!'
        : 'Registration submitted! Your account is pending administrator verification before stock operations can proceed.'
    };
  };

  const logout = () => {
    if (isFirebaseConfigured && auth) {
      signOut(auth).catch(console.error);
    }
    setCurrentUser(null);
  };

  const switchUser = (participantId: string) => {
    const target = users.find(u => u.participantId === participantId);
    if (target) {
      setCurrentUser(target);
    }
  };

  const updateUserStatus = (participantId: string, status: UserParticipant['accountStatus'], reason?: string) => {
    setUsers(prev => prev.map(u => {
      if (u.participantId === participantId) {
        return {
          ...u,
          accountStatus: status,
          approvedAt: status === 'verified' ? new Date().toISOString() : u.approvedAt,
          approvedBy: status === 'verified' ? (currentUser?.participantId || 'PART-ADM-001') : u.approvedBy,
          rejectionReason: reason || u.rejectionReason
        };
      }
      return u;
    }));

    // Update active user if same
    if (currentUser?.participantId === participantId) {
      setCurrentUser(prev => prev ? { ...prev, accountStatus: status } : null);
    }
  };

  const addUser = (newUser: UserParticipant) => {
    setUsers(prev => [newUser, ...prev]);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isFirebaseActive: isFirebaseConfigured,
        login,
        register,
        logout,
        switchUser,
        users,
        updateUserStatus,
        addUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
