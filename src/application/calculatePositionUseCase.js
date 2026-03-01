import { calculateLot } from "../domain/lotCalculator";

export function calculatePositionUseCase(input) {
  return calculateLot(input);
}