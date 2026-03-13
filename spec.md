# Image Vault

## Current State
New project with no existing functionality.

## Requested Changes (Diff)

### Add
- User authentication (login/register)
- Image upload with blob storage
- Ability to lock images with a PIN/password
- Gallery view showing all user images
- Locked images shown as blurred/hidden until unlocked
- Unlock images by entering the correct PIN
- Lock/unlock toggle per image
- Image metadata: title, locked status, PIN (hashed)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Use `authorization` component for user login/register
2. Use `blob-storage` component for image file storage
3. Backend: store image metadata (title, blobId, isLocked, pinHash) per user
4. Backend APIs: uploadImage, lockImage(pin), unlockImage(pin), deleteImage, listImages
5. Frontend: login/register page, gallery page with locked/unlocked image states, PIN modal for locking/unlocking
