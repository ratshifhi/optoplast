// Email persistence utility for PDF reports
import { useState, useEffect } from 'react';

const EMAIL_STORAGE_KEY = 'emailForPdf';

export function usePersistedEmail() {
  const [emailForPdf, setEmailForPdf] = useState<string>('');

  // Load saved email on component mount
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(EMAIL_STORAGE_KEY);
      if (savedEmail) {
        setEmailForPdf(savedEmail);
      }
    } catch (error) {
      console.warn('Failed to load saved email:', error);
    }
  }, []);

  // Save email to localStorage whenever it changes
  const handleEmailChange = (newEmail: string) => {
    setEmailForPdf(newEmail);
    try {
      if (newEmail.trim()) {
        localStorage.setItem(EMAIL_STORAGE_KEY, newEmail.trim());
      } else {
        localStorage.removeItem(EMAIL_STORAGE_KEY);
      }
    } catch (error) {
      console.warn('Failed to save email:', error);
    }
  };

  return {
    emailForPdf,
    handleEmailChange,
    clearEmail: () => handleEmailChange('')
  };
}

// Get saved email without React hook (for server-side or utility functions)
export function getSavedEmail(): string {
  try {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(EMAIL_STORAGE_KEY) || '';
    }
  } catch (error) {
    console.warn('Failed to get saved email:', error);
  }
  return '';
}

// Save email without React hook
export function saveEmail(email: string): void {
  try {
    if (typeof window !== 'undefined') {
      if (email.trim()) {
        localStorage.setItem(EMAIL_STORAGE_KEY, email.trim());
      } else {
        localStorage.removeItem(EMAIL_STORAGE_KEY);
      }
    }
  } catch (error) {
    console.warn('Failed to save email:', error);
  }
}