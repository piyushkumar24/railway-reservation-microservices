import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TicketModal from './TicketModal';

/**
 * TicketModal Component Tests
 * Tests modal rendering and user interactions
 */

const mockOnClose = vi.fn();

const mockReservation: any = {
  id: 'BOOK123456',
  trainId: 'TR12345',
  trainName: 'Express Train',
  origin: 'New York',
  destination: 'Los Angeles',
  journeyDate: '2024-05-15T10:00:00Z',
  name: 'John Doe',
  age: 30,
  sex: 'Male',
  className: 'First Class',
  totalAmount: 2500,
  pnr: 1234567890,
  paymentId: 'PAY123456789',
};

const renderTicketModal = (reservation = mockReservation) => {
  return render(
    <TicketModal reservation={reservation} onClose={mockOnClose} />
  );
};

describe('TicketModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render modal when rendered', () => {
      renderTicketModal();
      expect(screen.getAllByText('E-Ticket').length).toBeGreaterThan(0);
    });

    it('should display ticket information correctly', () => {
      renderTicketModal();
      expect(screen.getByText(mockReservation.trainName)).toBeInTheDocument();
      expect(screen.getByText(mockReservation.origin)).toBeInTheDocument();
      expect(screen.getByText(mockReservation.destination)).toBeInTheDocument();
      expect(screen.getByText(`₹${mockReservation.totalAmount.toLocaleString('en-IN')}`)).toBeInTheDocument();
    });

    it('should display passenger information', () => {
      renderTicketModal();
      expect(screen.getByText(mockReservation.name)).toBeInTheDocument();
      expect(screen.getByText(`${mockReservation.age} Yrs · ${mockReservation.sex}`)).toBeInTheDocument();
    });

    it('should display PNR number', () => {
      renderTicketModal();
      expect(screen.getAllByText(mockReservation.pnr.toString()).length).toBeGreaterThan(0);
    });
  });

  describe('User Interactions', () => {
    it('should call onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      renderTicketModal();

      // The close button doesn't have a label but it's the second button in the flex container
      const buttons = screen.getAllByRole('button');
      const closeButton = buttons[1]; // The first is download PDF, second is close
      
      await user.click(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should have download/print button functionality', async () => {
      const originalPrint = window.print;
      window.print = vi.fn();
      
      const user = userEvent.setup();
      renderTicketModal();
      
      const downloadButton = screen.getByRole('button', { name: /download pdf/i });
      expect(downloadButton).toBeInTheDocument();
      
      await user.click(downloadButton);
      expect(window.print).toHaveBeenCalledTimes(1);
      
      window.print = originalPrint;
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      renderTicketModal();
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings.length).toBeGreaterThan(0);
      expect(headings[0]).toHaveTextContent('E-Ticket');
    });
  });
});
