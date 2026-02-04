
import { UserContext, CareerPlan, AppState, CVAnalysis, OpportunityAnalysis, UserFeedback } from "../types";

// Keys for localStorage
const USERS_KEY = 'forgeai_users_db';
const DATA_KEY_PREFIX = 'forgeai_data_';
const AUTHOR_PHOTO_KEY = 'forgeai_author_photo';

interface UserCredentials {
  username: string;
  passwordHash: string; // Conceptual security
  registeredAt?: number;
}

interface UserData {
  state: AppState;
  context: UserContext | null;
  plan: CareerPlan | null;
  cvAnalysis: CVAnalysis | null;
  oppAnalysis: OpportunityAnalysis | null;
  completedArtifacts: string[];
  feedback?: UserFeedback | null;
  lastActive?: number;
}

// Admin Constants
export const ADMIN_USER = 'ndeihjosephkwenyui@gmail.com';
// Hash for 'Joeboy237' + salt
const ADMIN_PASS_HASH = btoa('Joeboy237' + "_forge_salt"); 

// Simple hash simulation (In production, use bcrypt on backend)
const hashPassword = (password: string): string => {
  return btoa(password + "_forge_salt"); 
};

export const authService = {
  // 1. REGISTER
  register: (username: string, password: string): { success: boolean; message?: string } => {
    // Guard: Prevent creating 'admin' user or using the reserved admin email
    if (username.toLowerCase() === ADMIN_USER || username.toLowerCase() === 'admin') {
      return { success: false, message: "This identifier is reserved for system protocol." };
    }

    const usersRaw = localStorage.getItem(USERS_KEY);
    const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];

    if (users.find(u => u.username === username)) {
      return { success: false, message: "User already exists." };
    }

    const newUser = { 
        username, 
        passwordHash: hashPassword(password),
        registeredAt: Date.now()
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Initialize empty data for user
    const initialData: UserData = {
      state: AppState.WELCOME,
      context: null,
      plan: null,
      cvAnalysis: null,
      oppAnalysis: null,
      completedArtifacts: [],
      feedback: null,
      lastActive: Date.now()
    };
    localStorage.setItem(DATA_KEY_PREFIX + username, JSON.stringify(initialData));

    return { success: true };
  },

  // 2. LOGIN
  login: (username: string, password: string): { success: boolean; message?: string; role?: 'ADMIN' | 'USER' } => {
    // Admin Check
    if (username === ADMIN_USER) {
        if (hashPassword(password) === ADMIN_PASS_HASH) {
            return { success: true, role: 'ADMIN' };
        } else {
            return { success: false, message: "Access Denied: Invalid Command Code." };
        }
    }

    const usersRaw = localStorage.getItem(USERS_KEY);
    const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];
    
    const user = users.find(u => u.username === username);
    
    if (!user || user.passwordHash !== hashPassword(password)) {
      return { success: false, message: "Invalid credentials." };
    }

    return { success: true, role: 'USER' };
  },

  // 3. LOAD DATA
  loadUserData: (username: string): UserData => {
    if (username === ADMIN_USER) {
        // Admin doesn't have a career plan
        return { 
            state: AppState.ADMIN, 
            context: null, 
            plan: null,
            cvAnalysis: null,
            oppAnalysis: null,
            completedArtifacts: [],
            feedback: null,
            lastActive: Date.now()
        };
    }

    const dataRaw = localStorage.getItem(DATA_KEY_PREFIX + username);
    if (!dataRaw) {
      return { 
        state: AppState.WELCOME, 
        context: null, 
        plan: null,
        cvAnalysis: null,
        oppAnalysis: null,
        completedArtifacts: [],
        feedback: null,
        lastActive: Date.now()
      };
    }
    return JSON.parse(dataRaw);
  },

  // 4. SAVE DATA
  saveUserData: (username: string, data: UserData) => {
    // Admin data is not persisted in this simplified flow
    if (username === ADMIN_USER) return; 
    
    const dataToSave = { ...data, lastActive: Date.now() };
    localStorage.setItem(DATA_KEY_PREFIX + username, JSON.stringify(dataToSave));
  },

  // 5. ADMIN UTILS
  getAdminData: () => {
    const usersRaw = localStorage.getItem(USERS_KEY);
    const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];
    
    return users.map(u => {
        const dataRaw = localStorage.getItem(DATA_KEY_PREFIX + u.username);
        const data: UserData | null = dataRaw ? JSON.parse(dataRaw) : null;
        return {
            username: u.username,
            hasPlan: !!data?.plan,
            planTitle: data?.plan?.primaryDirection?.title || 'N/A',
            location: data?.context?.location || 'Unknown',
            lastState: data?.state || 'Inactive',
            registeredAt: u.registeredAt || 0,
            lastActive: data?.lastActive || 0,
            readinessScore: data?.cvAnalysis?.readiness_assessment?.readiness_score || 0,
            skillGaps: data?.cvAnalysis?.gaps || [],
            // Feature Usage Analytics
            hasCV: !!data?.cvAnalysis,
            hasOppAnalysis: !!data?.oppAnalysis,
            artifactsCount: data?.completedArtifacts?.length || 0,
            feedback: data?.feedback || null
        };
    });
  },

  // 6. AUTHOR PHOTO UTILS
  getAuthorPhoto: (): string | null => {
    return localStorage.getItem(AUTHOR_PHOTO_KEY);
  },
  
  saveAuthorPhoto: (base64Data: string) => {
    localStorage.setItem(AUTHOR_PHOTO_KEY, base64Data);
  }
};
