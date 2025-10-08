import { IncidentState, shouldAutoResolve } from '../types/incidents';

describe('Incident State Machine', () => {
  describe('IncidentState', () => {
    it('should allow transition from open to resolved', () => {
      const state = new IncidentState('open');
      expect(state.canTransitionTo('resolved')).toBe(true);
    });

    it('should not allow transition from resolved to open', () => {
      const state = new IncidentState('resolved');
      expect(state.canTransitionTo('open')).toBe(false);
    });

    it('should return correct valid next states for open status', () => {
      const state = new IncidentState('open');
      expect(state.getNextValidStates()).toEqual(['resolved']);
    });

    it('should return empty array for resolved status', () => {
      const state = new IncidentState('resolved');
      expect(state.getNextValidStates()).toEqual([]);
    });
  });

  describe('shouldAutoResolve', () => {
    it('should return true for events older than 5 minutes', () => {
      const sixMinutesAgo = new Date(Date.now() - 6 * 60 * 1000);
      expect(shouldAutoResolve(sixMinutesAgo)).toBe(true);
    });

    it('should return false for recent events', () => {
      const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000);
      expect(shouldAutoResolve(threeMinutesAgo)).toBe(false);
    });

    it('should return true for events exactly 5 minutes old', () => {
      const exactlyFiveMinutes = new Date(Date.now() - 5 * 60 * 1000);
      expect(shouldAutoResolve(exactlyFiveMinutes)).toBe(true);
    });
  });
});
