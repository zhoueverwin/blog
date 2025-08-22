import { base44 } from '@/api/base44Client';

export class UserMatchingService {
  static async findUserByEmail(email) {
    try {
      // Try to find user in existing Base44 users
      const users = await base44.entities.User.list({
        filters: {
          email: { $eq: email }
        },
        limit: 1
      });
      
      if (users.length > 0) {
        return users[0];
      }
      
      return null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  }

  static async createOrUpdateUserFromGoogle(googleUser) {
    try {
      // First try to find existing user by email
      const existingUser = await this.findUserByEmail(googleUser.email);
      
      if (existingUser) {
        // Update existing user with Google info
        const updatedUser = await base44.entities.User.update(existingUser.id, {
          full_name: googleUser.name,
          picture: googleUser.picture,
          google_id: googleUser.sub,
          last_login: new Date().toISOString()
        });
        
        return updatedUser;
      } else {
        // Create new user with Google info
        const newUser = await base44.entities.User.create({
          email: googleUser.email,
          full_name: googleUser.name,
          picture: googleUser.picture,
          google_id: googleUser.sub,
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString(),
          role: 'user' // Default role
        });
        
        return newUser;
      }
    } catch (error) {
      console.error('Error creating/updating user:', error);
      throw error;
    }
  }

  static async syncUserWithDatabase(googleToken) {
    try {
      // Decode Google token to get user info
      const decoded = JSON.parse(atob(googleToken.split('.')[1]));
      const googleUser = {
        sub: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        picture: decoded.picture
      };
      
      // Sync with database
      const user = await this.createOrUpdateUserFromGoogle(googleUser);
      return user;
    } catch (error) {
      console.error('Error syncing user with database:', error);
      throw error;
    }
  }
}