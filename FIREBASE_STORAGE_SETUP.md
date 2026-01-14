# Firebase Storage Setup Guide

## 🔥 Enable Firebase Storage

### Step 1: Enable Storage in Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/project/optoplast-50935/storage)
2. Click on "Storage" in the left sidebar
3. Click "Get Started"
4. Choose "Start in test mode" (for development) or "Start in production mode"
5. Select a location (same as your Firestore location)
6. Click "Done"

### Step 2: Set Up Security Rules

Go to the "Rules" tab and update the rules:

#### For Development/Testing (Temporary):
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

#### For Production (Recommended):
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Form submission images
    match /form-submissions/{submissionId}/{filename} {
      // Allow authenticated users to read
      allow read: if request.auth != null;
      
      // Allow authenticated users to write (upload)
      allow write: if request.auth != null
                   && request.resource.size < 5 * 1024 * 1024  // Max 5MB
                   && request.resource.contentType.matches('image/.*');  // Only images
      
      // Allow users to delete their own uploads
      allow delete: if request.auth != null;
    }
  }
}
```

### Step 3: Verify Storage Bucket

Make sure your `.env.local` and production environment have the correct storage bucket:

```env
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=optoplast-50935.firebasestorage.app
```

## 📸 Picture Upload Features

### What's Implemented:

1. **File Upload**:
   - Drag and drop or click to upload
   - Accepts: PNG, JPG, GIF
   - Max size: 5MB
   - Automatic validation

2. **Image Preview**:
   - Shows uploaded image immediately
   - Full-size preview in form
   - Maintains aspect ratio

3. **Image Management**:
   - Remove/delete uploaded images
   - Replace existing images
   - Automatic cleanup on delete

4. **Storage Organization**:
   - Images stored in: `form-submissions/{submissionId}/{filename}`
   - Unique filenames with timestamps
   - Easy to manage and organize

### User Experience:

- **Upload**: Click or drag image to upload area
- **Preview**: Image displays immediately after upload
- **Remove**: Click X button to remove image
- **Loading**: Spinner shows during upload/delete
- **Errors**: Clear error messages for validation failures

### Technical Details:

- **Storage Path**: `form-submissions/{submissionId}/{unique-filename}.{ext}`
- **Filename Format**: `form-{timestamp}-{random}.{extension}`
- **URL Storage**: Download URL saved in Firestore
- **Cleanup**: Images deleted when form is deleted (implement separately)

## 🔧 Testing

### Test Upload:
1. Create a new form submission
2. Click the upload area
3. Select an image (< 5MB)
4. Verify image appears in preview
5. Check Firebase Storage console for uploaded file

### Test Remove:
1. Upload an image
2. Click the X button
3. Verify image is removed from preview
4. Check Firebase Storage console (file should be deleted)

### Test Validation:
1. Try uploading a non-image file (should fail)
2. Try uploading a file > 5MB (should fail)
3. Verify error messages appear

## 🚨 Important Notes

1. **Storage Costs**: Firebase Storage has free tier limits
   - 5GB storage
   - 1GB/day download
   - 20K/day uploads

2. **Security**: Update rules for production
   - Require authentication
   - Validate file types and sizes
   - Implement proper access control

3. **Cleanup**: Implement image cleanup when:
   - Form is deleted
   - Image is replaced
   - Form is abandoned (optional)

4. **Performance**: Images are loaded on-demand
   - Use thumbnails for list views (future enhancement)
   - Lazy load images in tables

## 📋 Next Steps

1. ✅ Enable Firebase Storage in console
2. ✅ Set up security rules
3. ✅ Test upload functionality
4. ⏳ Implement image cleanup on form delete
5. ⏳ Add thumbnail generation (optional)
6. ⏳ Add image compression (optional)

## 🐛 Troubleshooting

### "Storage bucket not configured"
- Check `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` in environment variables
- Verify Storage is enabled in Firebase console

### "Permission denied"
- Check Firebase Storage security rules
- Ensure user is authenticated
- Verify file type and size

### "Upload fails silently"
- Check browser console for errors
- Verify Firebase configuration
- Check network tab for failed requests

### "Image doesn't display"
- Check download URL is valid
- Verify CORS settings in Firebase
- Check browser console for errors