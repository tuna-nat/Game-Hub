import { GameState } from './types';

export const validateInput = (
  inputIndex: number, 
  activeIndex: number | null
): boolean => {
  if (activeIndex === null) return false;
  return inputIndex === activeIndex;
};

export const checkTimeout = (deadline: number): boolean => {
  return Date.now() > deadline;
};