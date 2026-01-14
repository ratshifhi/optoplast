// Firebase Storage service for handling file uploads
// THIS SERVICE IS CURRENTLY DISABLED - Picture upload functionality has been removed
// This file is kept for future reference but is not in use

/*
export class StorageService {
  /**
   * Upload an image to Firebase Storage
   * @param file - The image file to upload
   * @param path - The storage path (e.g., 'form-submissions/image.jpg')
   * @returns The download URL of the uploaded image
   */
  static async uploadImage(file: File, path: string): Promise<string> {
    // Only run on client side
    if (typeof window === 'undefined') {
      throw new Error('Storage service can only be used on the client side');
    }

    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('File must be an image');
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error('Image size must be less than 5MB');
      }

      // Dynamic import to avoid build issues - wrapped in try-catch
      let storage, ref, uploadBytes, getDownloadURL;
      
      try {
        const firebaseModule = await import('./firebase');
        storage = firebaseModule.storage;
        
        const storageModule = await import('firebase/storage');
        ref = storageModule.ref;
        uploadBytes = storageModule.uploadBytes;
        getDownloadURL = storageModule.getDownloadURL;
      } catch (importError) {
        console.error('Failed to import Firebase modules:', importError);
        throw new Error('Firebase Storage is not available. Please check your configuration.');
      }

      // Create storage reference
      const storageRef = ref(storage, path);

      // Upload file
      const snapshot = await uploadBytes(storageRef, file);

      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);

      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  /**
   * Delete an image from Firebase Storage
   * @param url - The download URL or path of the image to delete
   */
  static async deleteImage(url: string): Promise<void> {
    // Only run on client side
    if (typeof window === 'undefined') {
      throw new Error('Storage service can only be used on the client side');
    }

    try {
      // Dynamic import to avoid build issues
      let storage, ref, deleteObject;
      
      try {
        const firebaseModule = await import('./firebase');
        storage = firebaseModule.storage;
        
        const storageModule = await import('firebase/storage');
        ref = storageModule.ref;
        deleteObject = storageModule.deleteObject;
      } catch (importError) {
        console.error('Failed to import Firebase modules:', importError);
        throw new Error('Firebase Storage is not available. Please check your configuration.');
      }

      // Extract path from URL if it's a full URL
      let path = url;
      if (url.includes('firebasestorage.googleapis.com')) {
        const urlObj = new URL(url);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+?)\?/);
        if (pathMatch) {
          path = decodeURIComponent(pathMatch[1]);
        }
      }

      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  /**
   * Generate a unique filename for an image
   * @param originalName - The original filename
   * @param prefix - Optional prefix for the filename
   * @returns A unique filename
   */
  static generateUniqueFilename(originalName: string, prefix: string = ''): string {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split('.').pop();
    return `${prefix}${timestamp}-${randomString}.${extension}`;
  }

  /**
   * Get the storage path for a form submission image
   * @param submissionId - The form submission ID
   * @param filename - The filename
   * @returns The storage path
   */
  static getFormSubmissionImagePath(submissionId: string, filename: string): string {
    return `form-submissions/${submissionId}/${filename}`;
  }
}
*/

export default {}; // Empty export to prevent import errors