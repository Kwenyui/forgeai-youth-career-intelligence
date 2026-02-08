
import { UserContext, CareerPlan, AppState, CVAnalysis, OpportunityAnalysis, UserFeedback, AppRating, SavedRoadmap, ActivityLog, Mentor, MentorStatus, GamificationProfile, Badge, Challenge, LeaderboardEntry } from "../types";

// Keys for localStorage - KEY CONSTANTS MUST REMAIN UNCHANGED TO PERSIST DATA
const USERS_KEY = 'forgeai_users_db';
const DATA_KEY_PREFIX = 'forgeai_data_';
const GAME_KEY_PREFIX = 'forgeai_game_';
const AUTHOR_PHOTO_KEY = 'forgeai_author_photo';
const RATINGS_KEY = 'forgeai_ratings_db';
const ACTIVITY_KEY = 'forgeai_activity_log';
const MENTORS_KEY = 'forgeai_mentors_db';
const SESSION_KEY = 'forgeai_session_token'; // New: For session persistence

export type UserRole = 'USER' | 'MENTOR' | 'ADMIN';

interface UserCredentials {
  username: string;
  passwordHash: string;
  role: UserRole; 
  registeredAt: number;
  lastLogin: number;
  fullName?: string; 
}

interface UserData {
  state: AppState;
  context: UserContext | null;
  plan: CareerPlan | null; // Currently active plan
  savedRoadmaps: SavedRoadmap[]; // History
  cvAnalysis: CVAnalysis | null;
  oppAnalysis: OpportunityAnalysis | null;
  completedArtifacts: string[];
  feedback?: UserFeedback | null;
  lastActive: number;
}

// Admin Constants
export const ADMIN_USER = 'ndeihjosephkwenyui@gmail.com';
const ADMIN_PASS_HASH = btoa('Joeboy237' + "_forge_salt"); 

const hashPassword = (password: string): string => {
  return btoa(password + "_forge_salt"); 
};

// HELPER: Log Activity
const logActivity = (username: string, action: ActivityLog['action'], details?: string) => {
    if (username === ADMIN_USER) return; 

    const logsRaw = localStorage.getItem(ACTIVITY_KEY);
    const logs: ActivityLog[] = logsRaw ? JSON.parse(logsRaw) : [];
    
    const newLog: ActivityLog = {
        id: Date.now().toString() + Math.random().toString().slice(2, 5),
        username,
        action,
        timestamp: Date.now(),
        details
    };
    
    // Keep last 1000 logs
    const updatedLogs = [newLog, ...logs].slice(0, 1000);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updatedLogs));
};

// HELPER: Dispatch Toast
const dispatchToast = (title: string, message: string, type: 'xp' | 'badge' | 'info' | 'success') => {
    window.dispatchEvent(new CustomEvent('forge-toast', { 
        detail: { title, message, type } 
    }));
};

// INITIAL SEED MENTORS
const SEED_MENTORS: Mentor[] = [
    {
        id: 'm1',
        name: 'Dr. Elena Vance',
        role: 'Senior Data Scientist',
        company: 'Global Tech Corp',
        experienceYears: 12,
        bio: 'Expert in AI/ML transitions from non-traditional backgrounds. I help self-taught developers crack big tech interviews.',
        tags: ['Tech', 'Data Science', 'AI'],
        focusAreas: ['Technical Interviews', 'Portfolio Review'],
        isVisible: true,
        status: 'Approved'
    },
    {
        id: 'm2',
        name: 'Marcus Thorne',
        role: 'Investment Analyst',
        company: 'Vanguard Holdings',
        experienceYears: 8,
        bio: 'Focusing on emerging markets and financial literacy for young professionals. "Execution is everything."',
        tags: ['Finance', 'Business', 'Investment'],
        focusAreas: ['Career Strategy', 'Salary Negotiation'],
        isVisible: true,
        status: 'Approved'
    },
    {
        id: 'm3',
        name: 'Sarah Jenkins',
        role: 'Product Manager',
        company: 'StartUp Inc.',
        experienceYears: 5,
        bio: 'Transitioned from marketing to product. I specialize in resume optimization for pivoters.',
        tags: ['Product', 'Tech', 'Marketing'],
        focusAreas: ['CV Review', 'Leadership'],
        isVisible: true,
        status: 'Approved'
    },
    {
        id: 'm4',
        name: 'David Okafor',
        role: 'Civil Engineer',
        company: 'Infrastructure Ltd',
        experienceYears: 15,
        bio: 'Building resilient systems in resource-constrained environments. Mentoring young engineers on practical site management.',
        tags: ['Engineering', 'Construction', 'Project Management'],
        focusAreas: ['Industry Insight', 'Networking'],
        isVisible: true,
        status: 'Approved'
    }
];

// GAMIFICATION CONSTANTS
const LEVEL_THRESHOLDS = [0, 50, 100, 200, 350, 500, 750, 1000, 1500, 2500];

const BADGE_DEFINITIONS: Record<string, Omit<Badge, 'unlockedAt'>> = {
    'b_novice': { id: 'b_novice', name: 'Novice Forger', description: 'Reached Level 1', icon: '🔨' },
    'b_builder': { id: 'b_builder', name: 'Skill Builder', description: 'Reached Level 2', icon: '🧱' },
    'b_explorer': { id: 'b_explorer', name: 'Career Explorer', description: 'Reached Level 3', icon: '🧭' },
    'b_pioneer': { id: 'b_pioneer', name: 'The Pioneer', description: 'Forged your first roadmap.', icon: '🗺️' },
    'b_optimizer': { id: 'b_optimizer', name: 'Optimization Expert', description: 'Ran CV Forge analysis.', icon: '📄' },
    'b_scout': { id: 'b_scout', name: 'Opportunity Scout', description: 'Analyzed an opportunity.', icon: '🔭' },
    'b_critic': { id: 'b_critic', name: 'Constructive Critic', description: 'Provided system feedback.', icon: '📣' },
    'b_executor': { id: 'b_executor', name: 'Executioner', description: 'Completed 5 roadmap artifacts.', icon: '🔥' }
};

const DAILY_CHALLENGES: Challenge[] = [
    { id: 'c_quiz_1', title: 'Career Strategy Quiz', description: 'What matters more: Passion or Skills?', xpReward: 10, isCompleted: false, type: 'quiz', options: ['Passion', 'Skills', 'Both', 'None'], correctAnswer: 'Skills' },
    { id: 'c_quiz_2', title: 'Execution Quiz', description: 'What is a "Proof of Work"?', xpReward: 10, isCompleted: false, type: 'quiz', options: ['A Certificate', 'A Project', 'A Degree', 'A Resume'], correctAnswer: 'A Project' },
    { id: 'c_feedback', title: 'System Feedback', description: 'Rate the app to improve the algorithm.', xpReward: 20, isCompleted: false, type: 'action' },
    { id: 'quiz_skills_1', title: 'Career Skills Quick Quiz #1', description: 'Test your knowledge on modern career development.', xpReward: 0, isCompleted: false, type: 'action' }
];

export const authService = {
  // SESSION MANAGEMENT
  getCurrentSession: (): string | null => {
      try {
          return localStorage.getItem(SESSION_KEY);
      } catch (e) { return null; }
  },

  startSession: (username: string) => {
      localStorage.setItem(SESSION_KEY, username);
  },

  endSession: () => {
      localStorage.removeItem(SESSION_KEY);
  },

  // 1. REGISTER
  register: (username: string, password: string, role: UserRole = 'USER', fullName?: string): { success: boolean; message?: string } => {
    if (username.toLowerCase() === ADMIN_USER || username.toLowerCase() === 'admin') {
      return { success: false, message: "This identifier is reserved for system protocol." };
    }

    const usersRaw = localStorage.getItem(USERS_KEY);
    const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];

    if (users.find(u => u.username === username)) {
      return { success: false, message: "User already exists." };
    }

    const newUser: UserCredentials = { 
        username, 
        passwordHash: hashPassword(password),
        role,
        registeredAt: Date.now(),
        lastLogin: Date.now(),
        fullName
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Initialize Data
    const initialData: UserData = {
      // Changed: Default to ONBOARDING for new users (skipping landing page which they just saw)
      state: role === 'MENTOR' ? AppState.MENTOR_ONBOARDING : AppState.ONBOARDING,
      context: null,
      plan: null,
      savedRoadmaps: [],
      cvAnalysis: null,
      oppAnalysis: null,
      completedArtifacts: [],
      feedback: null,
      lastActive: Date.now()
    };
    localStorage.setItem(DATA_KEY_PREFIX + username, JSON.stringify(initialData));

    // Initialize Gamification Profile
    const initialGame: GamificationProfile = {
        xp: 0,
        level: 1,
        badges: [{ ...BADGE_DEFINITIONS['b_novice'], unlockedAt: Date.now() }],
        completedChallenges: []
    };
    localStorage.setItem(GAME_KEY_PREFIX + username, JSON.stringify(initialGame));

    // Create Initial Mentor Profile if Role is Mentor
    if (role === 'MENTOR') {
        const initialMentor: Mentor = {
            id: 'm_' + Date.now(),
            ownerUsername: username,
            name: fullName || username, 
            role: 'Applicant',
            company: '',
            experienceYears: 0,
            bio: '',
            tags: [],
            focusAreas: [],
            isVisible: false,
            status: 'Not Submitted'
        };
        const mentors = authService.getMentors(true); 
        mentors.push(initialMentor);
        localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
    }
    
    logActivity(username, 'REGISTER', `Role: ${role}`);

    return { success: true };
  },

  // 2. LOGIN
  login: (username: string, password: string): { success: boolean; message?: string; role?: UserRole } => {
    if (username === ADMIN_USER) {
        if (hashPassword(password) === ADMIN_PASS_HASH) {
            authService.startSession(ADMIN_USER);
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

    // Update Last Login
    user.lastLogin = Date.now();
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Ensure Gamification Profile Exists (Migration)
    const gameKey = GAME_KEY_PREFIX + username;
    if (!localStorage.getItem(gameKey)) {
        const initialGame: GamificationProfile = {
            xp: 0,
            level: 1,
            badges: [{ ...BADGE_DEFINITIONS['b_novice'], unlockedAt: Date.now() }],
            completedChallenges: []
        };
        localStorage.setItem(gameKey, JSON.stringify(initialGame));
    }

    logActivity(username, 'LOGIN');
    authService.startSession(username);

    return { success: true, role: user.role };
  },

  // 3. LOAD DATA
  loadUserData: (username: string): UserData => {
    if (username === ADMIN_USER) {
        return { 
            state: AppState.ADMIN, 
            context: null, 
            plan: null,
            savedRoadmaps: [],
            cvAnalysis: null,
            oppAnalysis: null,
            completedArtifacts: [],
            feedback: null,
            lastActive: Date.now()
        };
    }

    const dataRaw = localStorage.getItem(DATA_KEY_PREFIX + username);
    if (!dataRaw) {
      // Safe fallback
      return { 
        state: AppState.ONBOARDING, // Default to Onboarding now
        context: null, 
        plan: null,
        savedRoadmaps: [],
        cvAnalysis: null,
        oppAnalysis: null,
        completedArtifacts: [],
        feedback: null,
        lastActive: Date.now()
      };
    }
    return JSON.parse(dataRaw);
  },

  // 4. SAVE DATA (General)
  saveUserData: (username: string, data: Omit<UserData, 'lastActive'>) => {
    if (username === ADMIN_USER) return; 
    
    // Perform a merge with existing data to ensure we don't accidentally wipe fields if the passed object is partial
    const existing = authService.loadUserData(username);
    const merged: UserData = {
        ...existing,
        ...data,
        // Ensure complex objects are not overwritten by null unless intended.
        // The calling code usually sends the full state, but extra safety helps.
        context: data.context || existing.context,
        plan: data.plan || existing.plan,
        savedRoadmaps: data.savedRoadmaps.length > 0 ? data.savedRoadmaps : existing.savedRoadmaps,
        lastActive: Date.now()
    };

    localStorage.setItem(DATA_KEY_PREFIX + username, JSON.stringify(merged));
  },

  // 5. SAVE ROADMAP (Specialized)
  addRoadmap: (username: string, plan: CareerPlan, context: UserContext) => {
      const data = authService.loadUserData(username);
      
      const newRoadmap: SavedRoadmap = {
          id: Date.now().toString(),
          title: plan.primaryDirection.title,
          createdAt: Date.now(),
          plan: plan,
          context: context,
          isSelected: true // Default to active
      };

      // Deselect others
      const updatedRoadmaps = data.savedRoadmaps.map(r => ({...r, isSelected: false}));
      updatedRoadmaps.unshift(newRoadmap); // Add new one to top

      // Update User Profile with Full Name if missing
      const usersRaw = localStorage.getItem(USERS_KEY);
      if (usersRaw) {
          const users: UserCredentials[] = JSON.parse(usersRaw);
          const uIdx = users.findIndex(u => u.username === username);
          if (uIdx !== -1 && !users[uIdx].fullName) {
              users[uIdx].fullName = context.fullName;
              localStorage.setItem(USERS_KEY, JSON.stringify(users));
          }
      }

      // Save Data
      const newData: UserData = {
          ...data,
          savedRoadmaps: updatedRoadmaps,
          plan: plan, // Set as active
          context: context // Update context
      };
      
      // Use direct setItem here to skip the merge check in saveUserData since we have full context
      localStorage.setItem(DATA_KEY_PREFIX + username, JSON.stringify({...newData, lastActive: Date.now()}));
      
      // Award XP
      authService.awardXP(username, 10, 'Forged a Career Plan');
      authService.unlockBadge(username, 'b_pioneer');
      
      logActivity(username, 'FORGE_PLAN', `Created: ${plan.primaryDirection.title}`);
  },

  // 6. ADMIN UTILS
  getAdminData: () => {
    const usersRaw = localStorage.getItem(USERS_KEY);
    const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];
    
    // Activity Logs
    const logsRaw = localStorage.getItem(ACTIVITY_KEY);
    const logs: ActivityLog[] = logsRaw ? JSON.parse(logsRaw) : [];

    // All Mentors
    const allMentors = authService.getMentors(true);

    const userSummaries = users.map(u => {
        const dataRaw = localStorage.getItem(DATA_KEY_PREFIX + u.username);
        const data: UserData | null = dataRaw ? JSON.parse(dataRaw) : null;
        
        // Gamification Data
        const gameProfile = authService.getGamificationProfile(u.username);
        
        // Find if user is also a mentor
        const mentorProfile = allMentors.find(m => m.ownerUsername === u.username);

        return {
            username: u.username,
            role: u.role,
            fullName: u.fullName || (mentorProfile ? mentorProfile.name : 'N/A'),
            hasPlan: !!data?.plan,
            planTitle: data?.plan?.primaryDirection?.title || 'N/A',
            roadmapCount: data?.savedRoadmaps?.length || 0,
            location: data?.context?.location || 'Unknown',
            lastState: data?.state || 'Inactive',
            registeredAt: u.registeredAt || 0,
            lastActive: data?.lastActive || u.lastLogin || 0,
            readinessScore: data?.cvAnalysis?.readiness_assessment?.readiness_score || 0,
            skillGaps: data?.cvAnalysis?.gaps || [],
            hasCV: !!data?.cvAnalysis,
            hasOppAnalysis: !!data?.oppAnalysis,
            artifactsCount: data?.completedArtifacts?.length || 0,
            feedback: data?.feedback || null,
            // Gamification
            level: gameProfile.level,
            xp: gameProfile.xp,
            badges: gameProfile.badges.length
        };
    });

    return {
        users: userSummaries,
        activityLog: logs,
        mentors: allMentors
    };
  },

  // 7. MENTORSHIP UTILS
  getMentors: (isAdmin = false): Mentor[] => {
      const stored = localStorage.getItem(MENTORS_KEY);
      let mentors: Mentor[] = stored ? JSON.parse(stored) : [];
      
      if (mentors.length === 0) {
          mentors = SEED_MENTORS;
          localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      }

      if (isAdmin) return mentors;
      return mentors.filter(m => m.status === 'Approved' && m.isVisible);
  },

  getMentorProfile: (username: string): Mentor | undefined => {
      const mentors = authService.getMentors(true);
      return mentors.find(m => m.ownerUsername === username);
  },

  submitMentorApplication: (username: string, mentorData: Omit<Mentor, 'id' | 'ownerUsername' | 'status'>) => {
      const mentors = authService.getMentors(true);
      const existingIdx = mentors.findIndex(m => m.ownerUsername === username);
      
      if (existingIdx !== -1) {
          mentors[existingIdx] = {
              ...mentors[existingIdx],
              ...mentorData,
              status: 'Pending',
              isVisible: false
          };
      } else {
          const newMentor: Mentor = {
              ...mentorData,
              id: 'm_' + Date.now(),
              ownerUsername: username,
              status: 'Pending',
              isVisible: false
          };
          mentors.push(newMentor);
      }

      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      logActivity(username, 'MENTOR_APP', 'Submitted screening application');
  },

  saveMentor: (mentor: Mentor) => {
      const mentors = authService.getMentors(true);
      if (mentor.id.startsWith('new_')) {
          mentor.id = 'm_' + Date.now() + Math.random().toString().slice(2, 5);
      }
      mentors.push(mentor);
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      logActivity(ADMIN_USER, 'ADMIN_ACTION', `Manually added mentor ${mentor.name}`);
  },

  updateMentorProfile: (id: string, updates: Partial<Mentor>) => {
      const mentors = authService.getMentors(true);
      const idx = mentors.findIndex(m => m.id === id);
      if (idx !== -1) {
          mentors[idx] = { ...mentors[idx], ...updates };
          localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      }
  },

  updateMentorStatus: (id: string, status: MentorStatus) => {
      const mentors = authService.getMentors(true);
      const idx = mentors.findIndex(m => m.id === id);
      if (idx !== -1) {
          mentors[idx].status = status;
          if (status === 'Approved') {
              mentors[idx].isVisible = true; 
          } else {
              mentors[idx].isVisible = false;
          }
          localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
          logActivity(ADMIN_USER, 'ADMIN_ACTION', `Set mentor ${id} to ${status}`);
      }
  },

  deleteMentor: (id: string) => {
      const mentors = authService.getMentors(true);
      const filtered = mentors.filter(m => m.id !== id);
      localStorage.setItem(MENTORS_KEY, JSON.stringify(filtered));
  },

  getAuthorPhoto: (): string | null => {
    return localStorage.getItem(AUTHOR_PHOTO_KEY);
  },
  
  saveAuthorPhoto: (base64Data: string) => {
    localStorage.setItem(AUTHOR_PHOTO_KEY, base64Data);
  },

  submitAppRating: (rating: AppRating) => {
    const ratingsRaw = localStorage.getItem(RATINGS_KEY);
    const ratings: AppRating[] = ratingsRaw ? JSON.parse(ratingsRaw) : [];
    ratings.push(rating);
    localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
    
    // XP Award
    if (rating.username !== 'Anonymous') {
        authService.awardXP(rating.username, 2, 'Provided Feedback');
        authService.unlockBadge(rating.username, 'b_critic');
        authService.completeChallenge(rating.username, 'c_feedback');
    }
  },

  getAllAppRatings: (): AppRating[] => {
    const ratingsRaw = localStorage.getItem(RATINGS_KEY);
    return ratingsRaw ? JSON.parse(ratingsRaw) : [];
  },

  // === GAMIFICATION LOGIC ===
  
  getGamificationProfile: (username: string): GamificationProfile => {
      const key = GAME_KEY_PREFIX + username;
      const raw = localStorage.getItem(key);
      if (!raw) {
          // Initialize if missing
          const initial: GamificationProfile = { xp: 0, level: 1, badges: [{ ...BADGE_DEFINITIONS['b_novice'], unlockedAt: Date.now() }], completedChallenges: [] };
          localStorage.setItem(key, JSON.stringify(initial));
          return initial;
      }
      return JSON.parse(raw);
  },

  awardXP: (username: string, amount: number, reason: string) => {
      if (username === ADMIN_USER) return;
      const profile = authService.getGamificationProfile(username);
      
      profile.xp += amount;
      
      // Dispatch Toast
      dispatchToast(`+${amount} XP`, reason, 'xp');
      
      // Check Level Up
      let newLevel = profile.level;
      for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
          if (profile.xp >= LEVEL_THRESHOLDS[i]) {
              newLevel = i + 1;
              break;
          }
      }

      if (newLevel > profile.level) {
          profile.level = newLevel;
          dispatchToast(`LEVEL UP!`, `You reached Level ${newLevel}`, 'success');
          // Award badges for levels
          if (newLevel >= 2) authService.unlockBadge(username, 'b_builder');
          if (newLevel >= 3) authService.unlockBadge(username, 'b_explorer');
      }

      localStorage.setItem(GAME_KEY_PREFIX + username, JSON.stringify(profile));
      logActivity(username, 'EARN_XP', `+${amount} XP: ${reason}`);
      return profile;
  },

  unlockBadge: (username: string, badgeId: string) => {
      if (username === ADMIN_USER) return;
      const profile = authService.getGamificationProfile(username);
      
      if (!profile.badges.some(b => b.id === badgeId)) {
          const badgeDef = BADGE_DEFINITIONS[badgeId];
          if (badgeDef) {
              profile.badges.push({ ...badgeDef, unlockedAt: Date.now() });
              localStorage.setItem(GAME_KEY_PREFIX + username, JSON.stringify(profile));
              dispatchToast(`BADGE UNLOCKED`, badgeDef.name, 'badge');
          }
      }
  },

  completeChallenge: (username: string, challengeId: string): boolean => {
      const profile = authService.getGamificationProfile(username);
      if (profile.completedChallenges.includes(challengeId)) return false;

      const challenge = DAILY_CHALLENGES.find(c => c.id === challengeId);
      if (challenge) {
          profile.completedChallenges.push(challengeId);
          localStorage.setItem(GAME_KEY_PREFIX + username, JSON.stringify(profile));
          if (challenge.xpReward > 0) {
              authService.awardXP(username, challenge.xpReward, `Completed Challenge: ${challenge.title}`);
          }
          return true;
      }
      return false;
  },

  getChallenges: (username: string): Challenge[] => {
      const profile = authService.getGamificationProfile(username);
      return DAILY_CHALLENGES.map(c => ({
          ...c,
          isCompleted: profile.completedChallenges.includes(c.id)
      }));
  },

  getLeaderboard: (): LeaderboardEntry[] => {
      const usersRaw = localStorage.getItem(USERS_KEY);
      const users: UserCredentials[] = usersRaw ? JSON.parse(usersRaw) : [];
      
      const entries: LeaderboardEntry[] = users
          .filter(u => u.username !== ADMIN_USER && u.role !== 'ADMIN') // Exclude admin
          .map(u => {
              const profile = authService.getGamificationProfile(u.username);
              return {
                  username: u.username,
                  xp: profile.xp,
                  level: profile.level,
                  badgesCount: profile.badges.length,
                  rank: 0
              };
          })
          .sort((a, b) => b.xp - a.xp)
          .map((entry, index) => ({ ...entry, rank: index + 1 }));

      return entries;
  }
};
