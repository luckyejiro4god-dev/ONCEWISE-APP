import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  fbSignOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  FirebaseUser
} from '../services/firebase';
import { firestoreService } from '../services/firestoreService';
import { storage } from '../services/storage';
import { Organisation, Membership, UserRole } from '../types';
import { DEMO_ORGANISATION, DEMO_MEMBERSHIPS } from '../data/demoData';

interface AuthContextType {
  user: FirebaseUser | null;
  currentMember: Membership;
  currentOrg: Organisation;
  organisations: Organisation[];
  loading: boolean;
  isSuspended: boolean;
  authError: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role: UserRole, department: string) => Promise<void>;
  loginWithPersona: (personaId: string) => Promise<void>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  switchOrganisation: (orgId: string) => void;
  switchRoleForTesting: (role: UserRole) => void;
  checkPermission: (action: 'create_decision' | 'edit_decision' | 'approve_decision' | 'verify_implementation' | 'view_restricted' | 'manage_users' | 'manage_conflicts') => boolean;
  toggleUserSuspension: (userId: string, suspend: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentOrgId, setCurrentOrgId] = useState<string>(() => storage.getCurrentOrgId() || DEMO_ORGANISATION.id);
  const [currentMember, setCurrentMember] = useState<Membership>(() => storage.getCurrentMembership());
  const [currentOrg, setCurrentOrg] = useState<Organisation>(() => storage.getCurrentOrganisation());
  const [organisations, setOrganisations] = useState<Organisation[]>(() => storage.getOrganisations());

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        // Attempt to sync / load membership from Firestore or local state
        await firestoreService.seedOrganisationIfEmpty(currentOrgId, fbUser.uid);
        const org = await firestoreService.getOrganisation(currentOrgId);
        if (org) {
          setCurrentOrg(org);
        }

        const mem = await firestoreService.getMembership(currentOrgId, fbUser.uid);
        if (mem) {
          setCurrentMember(mem);
        } else {
          // If custom user, map from fallback or local
          const localMem = storage.getCurrentMembership();
          setCurrentMember({
            ...localMem,
            userId: fbUser.uid,
            userName: fbUser.displayName || localMem.userName,
            userEmail: fbUser.email || localMem.userEmail
          });
        }
      } else {
        // Unauthenticated or local demo state
        setCurrentMember(storage.getCurrentMembership());
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentOrgId]);

  // Subscribe to local storage fallback sync
  useEffect(() => {
    const unsubStorage = storage.subscribe(() => {
      setCurrentMember(storage.getCurrentMembership());
      setCurrentOrg(storage.getCurrentOrganisation());
      setOrganisations(storage.getOrganisations());
    });
    return unsubStorage;
  }, []);

  const login = async (email: string, pass: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      console.warn('Firebase signIn notice:', err?.message);
      // If user doesn't exist in remote auth yet (e.g. initial demo setup), fallback gracefully
      const matched = DEMO_MEMBERSHIPS.find((m) => m.userEmail.toLowerCase() === email.toLowerCase());
      if (matched) {
        storage.setCurrentUserId(matched.userId);
        setCurrentMember(matched);
      } else {
        throw new Error(err?.message || 'Invalid credentials.');
      }
    }
  };

  const register = async (name: string, email: string, pass: string, role: UserRole, department: string) => {
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: name });
      
      const newMembership: Membership = {
        id: `mem-${cred.user.uid}`,
        userId: cred.user.uid,
        userName: name,
        userEmail: email,
        organisationId: currentOrgId,
        role,
        department: department || 'Academic',
        title: `${role} - ${department}`,
        status: 'Active'
      };

      await firestoreService.setMembership(currentOrgId, newMembership);
      setCurrentMember(newMembership);
      storage.setCurrentUserId(cred.user.uid);
    } catch (err: any) {
      console.error('Registration error:', err);
      // Fallback local registration if remote is restricted
      const newId = `usr-${Date.now()}`;
      const newMembership: Membership = {
        id: `mem-${newId}`,
        userId: newId,
        userName: name,
        userEmail: email,
        organisationId: currentOrgId,
        role,
        department: department || 'Academic',
        title: `${role} - ${department}`,
        status: 'Active'
      };
      storage.setCurrentUserId(newId);
      setCurrentMember(newMembership);
    }
  };

  const loginWithPersona = async (personaId: string) => {
    setAuthError(null);
    const targetPersona = DEMO_MEMBERSHIPS.find((m) => m.userId === personaId);
    if (!targetPersona) return;

    storage.setCurrentUserId(targetPersona.userId);
    setCurrentMember(targetPersona);

    // Try authenticating with matching demo credentials in Firebase Auth
    const demoPassword = 'Password123!';
    try {
      await signInWithEmailAndPassword(auth, targetPersona.userEmail, demoPassword);
    } catch {
      try {
        const cred = await createUserWithEmailAndPassword(auth, targetPersona.userEmail, demoPassword);
        await updateProfile(cred.user, { displayName: targetPersona.userName });
      } catch (e) {
        // Fallback local simulated persona
      }
    }
  };

  const logout = async () => {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.warn('Signout note:', e);
    }
    setUser(null);
    // Revert to default view
    storage.setCurrentUserId(DEMO_MEMBERSHIPS[0].userId);
    setCurrentMember(DEMO_MEMBERSHIPS[0]);
  };

  const sendPasswordReset = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      throw new Error(err?.message || 'Failed to send password reset email.');
    }
  };

  const switchOrganisation = (orgId: string) => {
    storage.setCurrentOrgId(orgId);
    setCurrentOrgId(orgId);
  };

  const switchRoleForTesting = (role: UserRole) => {
    const updated: Membership = {
      ...currentMember,
      role
    };
    setCurrentMember(updated);
    firestoreService.setMembership(currentOrgId, updated).catch(() => {});
  };

  const toggleUserSuspension = async (userId: string, suspend: boolean) => {
    const members = storage.getMemberships(currentOrgId);
    const target = members.find((m) => m.userId === userId);
    if (target) {
      target.status = suspend ? 'Suspended' : 'Active';
      if (userId === currentMember.userId) {
        setCurrentMember({ ...currentMember, status: target.status });
      }
      await firestoreService.setMembership(currentOrgId, target);
      storage.addAuditLog({
        action: 'USER_ROLE_CHANGE',
        targetType: 'Membership',
        targetId: target.id,
        targetTitle: target.userName,
        details: `User status changed to ${target.status} by ${currentMember.userName}.`
      });
    }
  };

  const checkPermission = (action: 'create_decision' | 'edit_decision' | 'approve_decision' | 'verify_implementation' | 'view_restricted' | 'manage_users' | 'manage_conflicts'): boolean => {
    if (currentMember.status === 'Suspended') return false;
    const role = currentMember.role;

    switch (action) {
      case 'manage_users':
        return role === 'Platform Owner' || role === 'Organisation Owner' || role === 'Organisation Administrator';
      case 'create_decision':
      case 'edit_decision':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Decision Manager'
        );
      case 'approve_decision':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer'
        );
      case 'verify_implementation':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer' ||
          role === 'Decision Manager'
        );
      case 'manage_conflicts':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer'
        );
      case 'view_restricted':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator'
        );
      default:
        return false;
    }
  };

  const isSuspended = currentMember.status === 'Suspended';

  return (
    <AuthContext.Provider
      value={{
        user,
        currentMember,
        currentOrg,
        organisations,
        loading,
        isSuspended,
        authError,
        login,
        register,
        loginWithPersona,
        logout,
        sendPasswordReset,
        switchOrganisation,
        switchRoleForTesting,
        checkPermission,
        toggleUserSuspension
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
