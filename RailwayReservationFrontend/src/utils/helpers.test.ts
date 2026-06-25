import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Utility Function Tests
 * Tests common helper functions and utilities
 */

/**
 * Example: Format Currency
 */
function formatCurrency(amount: number, currency: string = 'USD'): string {
  return `${currency} ${amount.toFixed(2)}`;
}

/**
 * Example: Format Date
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Example: Validate Email
 */
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Example: Format Time
 */
function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours);
  const isAM = hour < 12;
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${isAM ? 'AM' : 'PM'}`;
}

describe('Utility Functions', () => {
  describe('formatCurrency', () => {
    it('should format amount with default USD currency', () => {
      expect(formatCurrency(100)).toBe('USD 100.00');
    });

    it('should format amount with specified currency', () => {
      expect(formatCurrency(250, 'INR')).toBe('INR 250.00');
    });

    it('should handle decimal amounts', () => {
      expect(formatCurrency(99.99)).toBe('USD 99.99');
    });

    it('should handle zero amount', () => {
      expect(formatCurrency(0)).toBe('USD 0.00');
    });

    it('should handle large amounts', () => {
      expect(formatCurrency(1000000.50, 'EUR')).toBe('EUR 1000000.50');
    });
  });

  describe('formatDate', () => {
    it('should format date correctly', () => {
      const result = formatDate('2024-05-15');
      expect(result).toMatch(/May 15, 2024/);
    });

    it('should handle different date formats', () => {
      const result = formatDate('2024-01-01');
      expect(result).toMatch(/January 1, 2024/);
    });

    it('should format current date', () => {
      const today = new Date().toISOString().split('T')[0];
      const result = formatDate(today);
      expect(result).toBeTruthy();
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('admin@company.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(validateEmail('invalid.email')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('test @example.com')).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(validateEmail('')).toBe(false);
      expect(validateEmail(' ')).toBe(false);
    });
  });

  describe('formatTime', () => {
    it('should format 24-hour time to 12-hour format', () => {
      expect(formatTime('14:30')).toBe('2:30 PM');
      expect(formatTime('09:45')).toBe('9:45 AM');
    });

    it('should handle midnight and noon', () => {
      expect(formatTime('00:00')).toBe('12:00 AM');
      expect(formatTime('12:00')).toBe('12:00 PM');
    });

    it('should format morning times', () => {
      expect(formatTime('06:15')).toBe('6:15 AM');
    });

    it('should format evening times', () => {
      expect(formatTime('18:45')).toBe('6:45 PM');
    });
  });
});
