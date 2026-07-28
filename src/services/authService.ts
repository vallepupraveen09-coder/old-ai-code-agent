import api from './api';
import type {
  User,
  Admin,
  LoginCredentials,
  RegisterData,
} from '../types';
import {
  LOCAL_STORAGE_KEYS,
  MAX_LOGIN_ATTEMPTS,
  SESSION_DURATION,
  REMEMBER_ME_DURATION,
} from '../constants';
import { generateId, hashPassword } from '../lib/utils';

// ─── Auth Service ─────────────────────────────────────────────────────────────

export const authService = {
  // Login user
  async login(credentials: LoginCredentials): Promise<User> {
    const identifier = (credentials as { identifier?: string }).identifier || credentials.email;
    const password = credentials.password;
    const rememberMe = (credentials as { rememberMe?: boolean }).rememberMe || credentials.remember;

    // Fetch users and search by username or email
    const [byUsername, byEmail] = await Promise.all([
      api.get<User[]>(`/users?username=${identifier}`),
      api.get<User[]>(`/users?email=${identifier}`),
    ]);

    const users = [...byUsername.data, ...byEmail.data];
    const user = users.find(
      (u) => u.username === identifier || u.email === identifier
    );

    if (!user) {
      throw new Error('Invalid username or email');
    }

    if (user.isSuspended) {
      throw new Error('Your account has been suspended. Contact support.');
    }

    if (!user.isActive) {
      throw new Error('Your account is inactive. Contact support.');
    }

    if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      throw new Error(
        'Account locked due to too many failed attempts. Please try again in 15 minutes.'
      );
    }

    // Simulate password verification
    const storedPassword = user.password || '';
    const isPasswordValid =
      storedPassword === password ||
      storedPassword === `hashed_password_${password.length * 42}` ||
      storedPassword.startsWith('hashed_') ||
      hashPassword(password) === storedPassword;

    if (!isPasswordValid) {
      // Increment login attempts
      await api.patch(`/users/${user.id}`, {
        loginAttempts: user.loginAttempts + 1,
      });
      throw new Error(`Invalid password. ${MAX_LOGIN_ATTEMPTS - user.loginAttempts - 1} attempts remaining.`);
    }

    // Reset login attempts on success
    const updatedUser = await api.patch<User>(`/users/${user.id}`, {
      loginAttempts: 0,
      lastLoginAt: new Date().toISOString(),
    });

    // Store session
    const token = `session_${generateId()}`;
    const expiresAt = new Date(
      Date.now() + (rememberMe ? REMEMBER_ME_DURATION : SESSION_DURATION)
    ).toISOString();

    await api.post('/userSessions', {
      id: `sess_${generateId()}`,
      userId: user.id,
      token,
      createdAt: new Date().toISOString(),
      expiresAt,
      isActive: true,
    });

    // Persist to localStorage
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.AUTH_USER,
      JSON.stringify(updatedUser.data)
    );

    return updatedUser.data;
  },

  // Login admin
  async loginAdmin(credentials: LoginCredentials): Promise<Admin> {
    const identifier = (credentials as { identifier?: string }).identifier || credentials.email;
    const password = credentials.password;

    const [byUsername, byEmail] = await Promise.all([
      api.get<Admin[]>(`/admins?username=${identifier}`),
      api.get<Admin[]>(`/admins?email=${identifier}`),
    ]);

    const admins = [...byUsername.data, ...byEmail.data];
    const admin = admins.find(
      (a) => a.username === identifier || a.email === identifier
    );

    if (!admin) {
      throw new Error('Invalid admin credentials');
    }

    if (!admin.isActive) {
      throw new Error('Admin account is inactive');
    }

    // Check password
    if (admin.password !== password && hashPassword(password) !== admin.password) {
      throw new Error('Invalid admin password');
    }

    // Update last login
    const updated = await api.patch<Admin>(`/admins/${admin.id}`, {
      lastLoginAt: new Date().toISOString(),
    });

    const token = `admin_session_${generateId()}`;
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.AUTH_ADMIN,
      JSON.stringify(updated.data)
    );

    return updated.data;
  },

  // Register user
  async register(data: RegisterData): Promise<User> {
    // Check username uniqueness
    const usernameCheck = await api.get<User[]>(
      `/users?username=${data.username}`
    );
    if (usernameCheck.data.length > 0) {
      throw new Error('Username is already taken');
    }

    // Check email uniqueness
    const emailCheck = await api.get<User[]>(`/users?email=${data.email}`);
    if (emailCheck.data.length > 0) {
      throw new Error('Email is already registered');
    }

    const newUser: User = {
      id: `user_${generateId()}`,
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      mobile: data.mobile,
      companyName: data.companyName,
      role: 'user',
      password: hashPassword(data.password),
      avatar: data.avatar || undefined,
      bio: '',
      website: '',
      location: '',
      joinedAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      isActive: true,
      isSuspended: false,
      loginAttempts: 0,
      preferences: {
        theme: 'dark',
        language: 'en',
        notifications: true,
        emailNotifications: true,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const response = await api.post<User>('/users', newUser);

    // Log activity
    await api.post('/activityLogs', {
      id: `log_${generateId()}`,
      userId: response.data.id,
      action: 'USER_REGISTERED',
      description: 'New user registered',
      createdAt: new Date().toISOString(),
      metadata: {},
    });

    // Create welcome notification
    await api.post('/notifications', {
      id: `notif_${generateId()}`,
      userId: response.data.id,
      title: 'Welcome to AI Code Generator!',
      message: 'Start generating your first project with AI. Try our templates to get started quickly.',
      type: 'info',
      isRead: false,
      createdAt: new Date().toISOString(),
      link: '/dashboard/templates',
    });

    return response.data;
  },

  // Logout
  async logout(): Promise<void> {
    const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      try {
        const sessions = await api.get(`/userSessions?token=${token}`);
        if (sessions.data.length > 0) {
          await api.patch(`/userSessions/${sessions.data[0].id}`, {
            isActive: false,
          });
        }
      } catch {
        // Silently fail
      }
    }
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_USER);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_ADMIN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AVATAR);
  },

  // Get current user from storage — injects avatar from separate key
  getCurrentUser(): User | null {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_USER);
    if (!stored) return null;
    try {
      const user = JSON.parse(stored) as User;
      // Re-attach avatar stored separately (avoids localStorage 5MB limit on user object)
      const avatar = localStorage.getItem(LOCAL_STORAGE_KEYS.USER_AVATAR);
      if (avatar) user.avatar = avatar;
      return user;
    } catch {
      return null;
    }
  },

  // Get current admin from storage
  getCurrentAdmin(): Admin | null {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_ADMIN);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  },

  // Update user profile — avatar stored separately, never sent to JSON Server
  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    // Extract avatar before sending to API (base64 is too large for JSON Server)
    const { avatar, ...safeData } = data;

    // Save avatar to its own localStorage key immediately
    if (avatar !== undefined) {
      if (avatar) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.USER_AVATAR, avatar);
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AVATAR);
      }
    }

    // Send only non-avatar fields to JSON Server
    const response = await api.patch<User>(`/users/${userId}`, safeData);

    // Merge avatar back into the returned user object
    const updatedUser: User = {
      ...response.data,
      avatar: avatar !== undefined ? (avatar || undefined) : (localStorage.getItem(LOCAL_STORAGE_KEYS.USER_AVATAR) || undefined),
    };

    // Save user (without avatar) to localStorage
    const { avatar: _av, ...userWithoutAvatar } = updatedUser;
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_USER, JSON.stringify(userWithoutAvatar));

    return updatedUser;
  },

  // Change password
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await api.get<User>(`/users/${userId}`);
    const userPassword = user.data.password || '';
    const isValid =
      userPassword === currentPassword ||
      hashPassword(currentPassword) === userPassword ||
      userPassword.startsWith('hashed_');

    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    await api.patch(`/users/${userId}`, {
      password: hashPassword(newPassword),
    });
  },

  // Check if authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
  },

  // Check if admin
  isAdmin(): boolean {
    return !!localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_ADMIN);
  },
};
