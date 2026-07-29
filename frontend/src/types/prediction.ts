export type Furnishing = "Furnished" | "Semi-Furnished" | "Unfurnished" | "Unknown";
export type Transaction = "New Property" | "Resale" | "Other" | "Rent/Lease" | "Unknown";
export type Ownership =
  | "Freehold"
  | "Co-operative Society"
  | "Power Of Attorney"
  | "Leasehold"
  | "Unknown";
export type Facing =
  | "East"
  | "West"
  | "North"
  | "South"
  | "North - East"
  | "North - West"
  | "South -West"
  | "South - East"
  | "Unknown";

export interface PredictionRequest {
  location: string;
  carpet_area_sqft: number;
  floor_num: number;
  bathroom: number;
  balcony: number;
  furnishing: Furnishing;
  transaction: Transaction;
  ownership: Ownership;
  facing: Facing;
}

export interface PredictionResponse {
  predicted_price: number;
}
