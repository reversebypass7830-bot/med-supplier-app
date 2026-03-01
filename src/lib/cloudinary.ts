export const CLOUDINARY_UPLOAD_PRESET = 'ml_default';
export const CLOUDINARY_CLOUD_NAME = 'dbuwndic4';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

export const uploadToCloudinary = async (file: File) => {
  // Security Validations
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Payload too large. Maximum size is 5MB.');
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file format. Only JPEG, PNG, and WEBP are accepted.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Upload failed');
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};
