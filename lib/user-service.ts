// User management service with Firestore
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  deleteField,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'manager' | 'user';
export type UserStatus = 'active' | 'pending' | 'suspended';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  hashedPassword?: string;
  inviteToken?: string;
  inviteExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  createdBy?: string;
}

export interface CreateUserData {
  email: string;
  name: string;
  role: UserRole;
  password?: string;
  sendInvite?: boolean;
}

export interface UpdateUserData {
  name?: string;
  role?: UserRole;
  status?: UserStatus;
}

const USERS_COLLECTION = 'users';

// Helper to convert Firestore timestamp to Date
function timestampToDate(timestamp: any): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  if (timestamp?.toDate) {
    return timestamp.toDate();
  }
  return new Date(timestamp);
}

export class UserService {
  // Get all users
  static async getAll(): Promise<User[]> {
    try {
      const usersRef = collection(db, USERS_COLLECTION);
      const snapshot = await getDocs(usersRef);
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          email: data.email,
          name: data.name,
          role: data.role,
          status: data.status,
          hashedPassword: data.hashedPassword,
          inviteToken: data.inviteToken,
          inviteExpiry: data.inviteExpiry ? timestampToDate(data.inviteExpiry) : undefined,
          createdAt: timestampToDate(data.createdAt),
          updatedAt: timestampToDate(data.updatedAt),
          lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : undefined,
          createdBy: data.createdBy,
        };
      });
    } catch (error) {
      console.error('Error getting users:', error);
      throw new Error('Failed to fetch users');
    }
  }

  // Get user by ID
  static async getById(id: string): Promise<User | null> {
    try {
      const userRef = doc(db, USERS_COLLECTION, id);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        return null;
      }

      const data = userDoc.data();
      return {
        id: userDoc.id,
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
        hashedPassword: data.hashedPassword,
        inviteToken: data.inviteToken,
        inviteExpiry: data.inviteExpiry ? timestampToDate(data.inviteExpiry) : undefined,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
        lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : undefined,
        createdBy: data.createdBy,
      };
    } catch (error) {
      console.error('Error getting user:', error);
      throw new Error('Failed to fetch user');
    }
  }

  // Get user by email
  static async getByEmail(email: string): Promise<User | null> {
    try {
      const usersRef = collection(db, USERS_COLLECTION);
      const q = query(usersRef, where('email', '==', email.toLowerCase()));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const data = doc.data();
      
      return {
        id: doc.id,
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
        hashedPassword: data.hashedPassword,
        inviteToken: data.inviteToken,
        inviteExpiry: data.inviteExpiry ? timestampToDate(data.inviteExpiry) : undefined,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
        lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : undefined,
        createdBy: data.createdBy,
      };
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw new Error('Failed to fetch user');
    }
  }

  // Create user
  static async create(data: CreateUserData, createdBy?: string): Promise<User> {
    try {
      // Check if user already exists
      const existingUser = await this.getByEmail(data.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const userRef = doc(collection(db, USERS_COLLECTION));
      const userId = userRef.id;

      let hashedPassword: string | undefined;
      let inviteToken: string | undefined;
      let inviteExpiry: Date | undefined;
      let status: UserStatus = 'active';

      if (data.password) {
        // Hash password if provided
        hashedPassword = await bcrypt.hash(data.password, 10);
      } else if (data.sendInvite) {
        // Generate invite token
        inviteToken = this.generateInviteToken();
        inviteExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        status = 'pending';
      }

      // Build userData object, only including defined fields
      const userData: any = {
        email: data.email.toLowerCase(),
        name: data.name,
        role: data.role,
        status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Only add optional fields if they have values
      if (hashedPassword) {
        userData.hashedPassword = hashedPassword;
      }
      if (inviteToken) {
        userData.inviteToken = inviteToken;
      }
      if (inviteExpiry) {
        userData.inviteExpiry = inviteExpiry;
      }
      if (createdBy) {
        userData.createdBy = createdBy;
      }

      await setDoc(userRef, userData);

      return {
        id: userId,
        email: data.email.toLowerCase(),
        name: data.name,
        role: data.role,
        status,
        hashedPassword,
        inviteToken,
        inviteExpiry,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy,
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Update user
  static async update(id: string, data: UpdateUserData): Promise<User> {
    try {
      const userRef = doc(db, USERS_COLLECTION, id);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        throw new Error('User not found');
      }

      // Build update data, only including defined fields
      const updateData: any = {
        updatedAt: serverTimestamp(),
      };

      // Only add fields that are defined
      if (data.name !== undefined) {
        updateData.name = data.name;
      }
      if (data.role !== undefined) {
        updateData.role = data.role;
      }
      if (data.status !== undefined) {
        updateData.status = data.status;
      }

      await updateDoc(userRef, updateData);

      const updatedUser = await this.getById(id);
      if (!updatedUser) {
        throw new Error('Failed to fetch updated user');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Delete user
  static async delete(id: string): Promise<void> {
    try {
      const userRef = doc(db, USERS_COLLECTION, id);
      await deleteDoc(userRef);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw new Error('Failed to delete user');
    }
  }

  // Verify password
  static async verifyPassword(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.getByEmail(email);
      
      if (!user || !user.hashedPassword) {
        return null;
      }

      const isValid = await bcrypt.compare(password, user.hashedPassword);
      
      if (!isValid) {
        return null;
      }

      // Update last login
      await this.updateLastLogin(user.id);

      return user;
    } catch (error) {
      console.error('Error verifying password:', error);
      return null;
    }
  }

  // Update last login
  static async updateLastLogin(id: string): Promise<void> {
    try {
      const userRef = doc(db, USERS_COLLECTION, id);
      await updateDoc(userRef, {
        lastLogin: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }

  // Setup account with invite token
  static async setupAccount(token: string, password: string, name?: string): Promise<User> {
    try {
      // Find user by invite token
      const usersRef = collection(db, USERS_COLLECTION);
      const q = query(usersRef, where('inviteToken', '==', token));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        throw new Error('Invalid invite token');
      }

      const userDoc = snapshot.docs[0];
      const userData = userDoc.data();

      // Check if token is expired
      if (userData.inviteExpiry) {
        const expiry = timestampToDate(userData.inviteExpiry);
        if (expiry < new Date()) {
          throw new Error('Invite token has expired');
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Update user
      const userRef = doc(db, USERS_COLLECTION, userDoc.id);
      await updateDoc(userRef, {
        hashedPassword,
        name: name || userData.name,
        status: 'active',
        inviteToken: deleteField(),
        inviteExpiry: deleteField(),
        updatedAt: serverTimestamp(),
      });

      const updatedUser = await this.getById(userDoc.id);
      if (!updatedUser) {
        throw new Error('Failed to fetch updated user');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error setting up account:', error);
      throw error;
    }
  }

  // Generate invite token
  private static generateInviteToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  // Resend invite
  static async resendInvite(id: string): Promise<string> {
    try {
      const inviteToken = this.generateInviteToken();
      const inviteExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const userRef = doc(db, USERS_COLLECTION, id);
      await updateDoc(userRef, {
        inviteToken,
        inviteExpiry,
        status: 'pending',
        updatedAt: serverTimestamp(),
      });

      return inviteToken;
    } catch (error) {
      console.error('Error resending invite:', error);
      throw new Error('Failed to resend invite');
    }
  }

  // Generate password reset token
  static async generatePasswordResetToken(email: string): Promise<string> {
    try {
      const user = await this.getByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }

      const resetToken = this.generateInviteToken(); // Reuse token generation
      const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      const userRef = doc(db, USERS_COLLECTION, user.id);
      await updateDoc(userRef, {
        resetToken,
        resetExpiry,
        updatedAt: serverTimestamp(),
      });

      return resetToken;
    } catch (error) {
      console.error('Error generating password reset token:', error);
      throw error;
    }
  }

  // Reset password with token
  static async resetPassword(token: string, newPassword: string): Promise<User> {
    try {
      // Find user by reset token
      const usersRef = collection(db, USERS_COLLECTION);
      const q = query(usersRef, where('resetToken', '==', token));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        throw new Error('Invalid reset token');
      }

      const userDoc = snapshot.docs[0];
      const userData = userDoc.data();

      // Check if token is expired
      if (userData.resetExpiry) {
        const expiry = timestampToDate(userData.resetExpiry);
        if (expiry < new Date()) {
          throw new Error('Reset token has expired');
        }
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user
      const userRef = doc(db, USERS_COLLECTION, userDoc.id);
      await updateDoc(userRef, {
        hashedPassword,
        resetToken: deleteField(),
        resetExpiry: deleteField(),
        updatedAt: serverTimestamp(),
      });

      const updatedUser = await this.getById(userDoc.id);
      if (!updatedUser) {
        throw new Error('Failed to fetch updated user');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  }

  // Admin: Generate temporary password for user activation
  static async generateTemporaryPassword(userId: string): Promise<string> {
    try {
      // Generate a random temporary password
      const tempPassword = this.generateRandomPassword();
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        hashedPassword,
        status: 'active',
        // Clear any existing invite/reset tokens
        inviteToken: deleteField(),
        inviteExpiry: deleteField(),
        resetToken: deleteField(),
        resetExpiry: deleteField(),
        updatedAt: serverTimestamp(),
      });

      return tempPassword; // Return plain text password for admin to copy
    } catch (error) {
      console.error('Error generating temporary password:', error);
      throw new Error('Failed to generate temporary password');
    }
  }

  // Admin: Activate user account
  static async activateUser(userId: string): Promise<User> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        status: 'active',
        updatedAt: serverTimestamp(),
      });

      const updatedUser = await this.getById(userId);
      if (!updatedUser) {
        throw new Error('Failed to fetch updated user');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error activating user:', error);
      throw new Error('Failed to activate user');
    }
  }

  // Admin: Suspend user account
  static async suspendUser(userId: string): Promise<User> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        status: 'suspended',
        updatedAt: serverTimestamp(),
      });

      const updatedUser = await this.getById(userId);
      if (!updatedUser) {
        throw new Error('Failed to fetch updated user');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error suspending user:', error);
      throw new Error('Failed to suspend user');
    }
  }

  // Generate random password
  private static generateRandomPassword(): string {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one of each type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // Uppercase
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // Lowercase
    password += '0123456789'[Math.floor(Math.random() * 10)]; // Number
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // Special char
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }
}

export const userService = UserService;
