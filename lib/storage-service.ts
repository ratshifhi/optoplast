// Simple image storage using base64 encoding
// This avoids Firebase Storage compatibility issues

export class StorageService {
  // Convert file to base64 data URL
  static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Upload file as base64 (for form submissions)
  static async uploadFormPicture(file: File, submissionId: string): Promise<string> {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image file');
      }

      // Validate file size (max 2MB for base64 to avoid database bloat)
      if (file.size > 2 * 1024 * 1024) {
        throw new Error('File size must be less than 2MB');
      }

      // Convert to base64
      const base64 = await this.fileToBase64(file);
      return base64;
    } catch (error) {
      console.error('Error processing image:', error);
      throw error;
    }
  }

  // Delete form picture (for base64, we just return success since it's stored in the record)
  static async deleteFormPicture(url: string): Promise<void> {
    // For base64 storage, deletion is handled by removing the URL from the record
    return Promise.resolve();
  }
}

export default StorageService;
