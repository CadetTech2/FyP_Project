import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserParticipant, ParticipantCategory } from '../types';
import { INITIAL_USERS } from '../data/initialData';
import { ENDPOINTS, apiFetch } from '../config/api';

interface AuthContextType {
  currentUser: UserParticipant | null;
  isAuthenticated: boolean;
  isFirebaseActive: boolean;
  isApiConnected: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  register: (userData: Partial<UserParticipant>) => Promise<{ success: boolean; message?: string; participantId?: string }>;
  logout: () => void;
  switchUser: (participantId: string) => void;
  users: UserParticipant[];
  updateUserStatus: (participantId: string, status: UserParticipant['accountStatus'], reason?: string) => void;
  addUser: (user: UserParticipant) => void;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USERS_KEY = 'van_traceability_users_v1';
const LOCAL_STORAGE_CURRENT_USER_KEY = 'van_traceability_active_user_v1';
const API_CONNECTED_KEY = 'van_api_connected';

// Map Django API participant to frontend UserParticipant shape
function apiToUser(p: any): UserParticipant {
  return {
    userId: p.participant_id,
    participantId: p.participant_id,
    fullName: p.full_name,
    email: p.email,
    phone: p.phone,
    cnic: p.cnic || '',
    organizationName: p.organization_name,
    organizationType: p.organization_type,
    participantType: p.participant_type as ParticipantCategory,
    businessAddress: p.business_address,
    city: p.city,
    district: p.district || p.city,
    registrationDocUrl: p.registration_doc_url || '',
    accountStatus: p.account_status,
    createdAt: p.created_at,
    approvedAt: p.approved_at || undefined,
    approvedBy: p.approved_by || undefined,
    rejectionReason: p.rejection_reason || undefined,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isApiConnected, setIsApiConnected] = useState(false);

  const [users, setUsers] = useState<UserParticipant[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserParticipant | null>(() => {
    const savedActive = localStorage.getItem(LOCAL_STORAGE_CURRENT_USER_KEY);
    if (savedActive) {
      try { return JSON.parse(savedActive); } catch { /* ignore */ }
    }
    return INITIAL_USERS[0]; // Default to admin for quick eval
  });

  // On mount: try to fetch users from Django API
  const refreshUsers = async () => {
    try {
      const apiUsers = await apiFetch<any[]>(ENDPOINTS.participants);
      const mapped = apiUsers.map(apiToUser);
      setUsers(mapped);
      setIsApiConnected(true);
      localStorage.setItem(API_CONNECTED_KEY, 'true');
      localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(mapped));
    } catch (err) {
      console.warn('[AuthContext] Django API not reachable — using local data', err);
      setIsApiConnected(false);
      localStorage.setItem(API_CONNECTED_KEY, 'false');
    }
  };

  useEffect(() => {
    refreshUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_KEY);
    }
  }, [currentUser]);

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

  const login = async (email: string, _password?: string): Promise<{ success: boolean; message?: string }> => {
    // 1. Try Django API login
    if (isApiConnected) {
      try {
        const apiUser = await apiFetch<any>(ENDPOINTS.login, {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        const user = apiToUser(apiUser);
        // Merge into local users list
        setUsers(prev => {
          const exists = prev.find(u => u.participantId === user.participantId);
          return exists ? prev.map(u => u.participantId === user.participantId ? user : u) : [user, ...prev];
        });
        setCurrentUser(user);
        return { success: true };
      } catch (err: any) {
        return { success: false, message: err.message || 'Login failed.' };
      }
    }

    // 2. Fallback: local lookup
    const matchedUser = users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (!matchedUser) return { success: false, message: 'No registered participant found with this email address.' };
    if (matchedUser.accountStatus === 'suspended') return { success: false, message: 'This account has been suspended by the administrator.' };
    if (matchedUser.accountStatus === 'rejected') {
      return { success: false, message: `Registration rejected: ${matchedUser.rejectionReason || 'Requirements not met.'}` };
    }
    setCurrentUser(matchedUser);
    return { success: true };
  };

  const register = async (userData: Partial<UserParticipant>): Promise<{ success: boolean; message?: string; participantId?: string }> => {
    // 1. Try Django API registration
    if (isApiConnected) {
      try {
        const payload = {
          full_name: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          cnic: userData.cnic,
          organization_name: userData.organizationName || userData.fullName,
          organization_type: userData.organizationType,
          participant_type: userData.participantType,
          business_address: userData.businessAddress,
          city: userData.city,
          district: userData.district || userData.city,
          registration_doc_url: userData.registrationDocUrl,
        };
        const apiUser = await apiFetch<any>(ENDPOINTS.register, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const user = apiToUser(apiUser);
        setUsers(prev => [user, ...prev]);
        if (user.accountStatus === 'verified') setCurrentUser(user);
        return {
          success: true,
          participantId: user.participantId,
          message: user.accountStatus === 'verified'
            ? 'Account registered and verified!'
            : 'Registration submitted! Pending administrator verification.',
        };
      } catch (err: any) {
        return { success: false, message: err.message || 'Registration failed.' };
      }
    }

    // 2. Local fallback
    const existing = users.find(u => u.email.toLowerCase() === (userData.email || '').toLowerCase());
    if (existing) return { success: false, message: 'A participant is already registered with this email.' };

    const category = userData.participantType || 'farmer';
    const prefix = getPrefix(category);
    const count = users.filter(u => u.participantType === category).length + 1;
    const participantId = `${prefix}-${String(count).padStart(3, '0')}`;
    const isAutoVerified = category === 'farmer';

    const newUser: UserParticipant = {
      userId: `user-${Date.now()}`,
      participantId,
      fullName: userData.fullName || 'Anonymous',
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
      accountStatus: isAutoVerified ? 'verified' : 'pending_verification',
      createdAt: new Date().toISOString(),
      approvedAt: isAutoVerified ? new Date().toISOString() : undefined,
      approvedBy: isAutoVerified ? 'SYSTEM_AUTO' : undefined,
    };

    setUsers(prev => [newUser, ...prev]);
    if (isAutoVerified) setCurrentUser(newUser);

    return {
      success: true,
      participantId,
      message: isAutoVerified
        ? 'Account registered and verified!'
        : 'Registration submitted! Pending administrator verification.',
    };
  };

  const logout = () => setCurrentUser(null);

  const switchUser = (participantId: string) => {
    const target = users.find(u => u.participantId === participantId);
    if (target) setCurrentUser(target);
  };

  const updateUserStatus = async (participantId: string, status: UserParticipant['accountStatus'], reason?: string) => {
    // Try API first
    if (isApiConnected) {
      try {
        const apiUser = await apiFetch<any>(ENDPOINTS.updateStatus(participantId), {
          method: 'POST',
          body: JSON.stringify({ status, reason, admin_id: currentUser?.participantId }),
        });
        const updated = apiToUser(apiUser);
        setUsers(prev => prev.map(u => u.participantId === participantId ? updated : u));
        if (currentUser?.participantId === participantId) setCurrentUser(updated);
        return;
      } catch (err) {
        console.warn('API updateStatus failed, updating locally', err);
      }
    }

    // Local fallback
    setUsers(prev => prev.map(u => {
      if (u.participantId === participantId) {
        return {
          ...u, accountStatus: status,
          approvedAt: status === 'verified' ? new Date().toISOString() : u.approvedAt,
          approvedBy: status === 'verified' ? (currentUser?.participantId || 'PART-ADM-001') : u.approvedBy,
          rejectionReason: reason || u.rejectionReason,
        };
      }
      return u;
    }));
    if (currentUser?.participantId === participantId) {
      setCurrentUser(prev => prev ? { ...prev, accountStatus: status } : null);
    }
  };

  const addUser = (newUser: UserParticipant) => setUsers(prev => [newUser, ...prev]);

  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated: !!currentUser,
      isFirebaseActive: false,
      isApiConnected,
      login,
      register,
      logout,
      switchUser,
      users,
      updateUserStatus,
      addUser,
      refreshUsers,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
