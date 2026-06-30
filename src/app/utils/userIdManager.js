// Utility untuk mengelola User ID yang unik
export const UserIdManager = {
  // Ambil atau generate user ID yang unik
  getUserId: () => {
    let userId = localStorage.getItem('user_id');
    if (!userId) {
      // Generate ID unik dengan format: timestamp + random string
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substr(2, 9);
      userId = `user_${timestamp}_${randomStr}`;
      localStorage.setItem('user_id', userId);
      console.log('Generated new user ID:', userId);
    }
    return userId;
  },

  // Reset user ID (untuk testing atau logout)
  resetUserId: () => {
    localStorage.removeItem('user_id');
    console.log('User ID reset');
  },

  // Set user ID manual (untuk login dengan ID spesifik)
  setUserId: (id) => {
    localStorage.setItem('user_id', id);
    console.log('User ID set to:', id);
  },

  // Generate session ID untuk tracking
  getSessionId: () => {
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substr(2, 9);
      sessionId = `session_${timestamp}_${randomStr}`;
      sessionStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  }
};