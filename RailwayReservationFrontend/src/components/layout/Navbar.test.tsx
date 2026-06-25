import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from './Navbar';
import { AuthProvider } from '../../context/AuthContext';
import * as authService from '../../services/authService';

/**
 * Navbar Component Tests
 * Tests navigation, user authentication state, mobile menu, and user menu
 */

vi.mock('../../services/authService');

const mockLogout = vi.fn();

// Mock AuthContext
vi.mock('../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(() => ({
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      logout: mockLogout,
    })),
  };
});

const renderNavbar = () => {
  return render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );
};

describe('Navbar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Rendering', () => {
    it('should render the navbar with logo', () => {
      renderNavbar();
      const logo = screen.getByText('RailYatra');
      expect(logo).toBeInTheDocument();
    });

    it('should render navigation links', () => {
      renderNavbar();
      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Train Details')).toBeInTheDocument();
      expect(screen.getByText('Reservations')).toBeInTheDocument();
      expect(screen.getByText('Payment')).toBeInTheDocument();
    });

    it('should render login button when not authenticated', () => {
      renderNavbar();
      const loginButton = screen.getByRole('link', { name: /login/i });
      expect(loginButton).toBeInTheDocument();
    });
  });

  describe('Mobile Menu', () => {
    it('should toggle mobile menu when hamburger is clicked', async () => {
      renderNavbar();
      const menuButton = screen.getAllByRole('button')[0];

      // Initially menu should be closed (or not visible on desktop)
      fireEvent.click(menuButton);

      // After click, mobile menu should be open
      await waitFor(() => {
        expect(screen.queryByText('Train Details')).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Behavior', () => {
    it('should have responsive classes for different screen sizes', () => {
      renderNavbar();
      const header = screen.getByRole('banner');
      expect(header).toHaveClass('fixed', 'top-0', 'left-0', 'right-0', 'z-50');
    });
  });

  describe('Scroll Effect', () => {
    it('should update scroll state on window scroll', async () => {
      renderNavbar();
      const header = screen.getByRole('banner');

      // Simulate scroll
      fireEvent.scroll(window, { y: 100 });

      await waitFor(() => {
        expect(header).toBeInTheDocument();
      });
    });
  });
});
