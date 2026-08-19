import { ObjectId } from 'mongodb';

export interface CreateCustomerRequest {
  name: string;
  pan: string;
  dob: string;  // ISO date string
  address: {
    line1: string;
    city: string;
    pincode: string;
  };
}

export interface CustomerDocument {
  _id?: ObjectId;
  name: string;
  pan: string;
  dob: string;
  address: { line1: string; city: string; pincode: string };
  kycStatus: 'pending' | 'verified' | 'rejected';
  createdAt: Date;
}

export interface AccountDocument {
  _id?: ObjectId;
  customerId: string;
  type: 'savings' | 'current';
  balance: number;
  currency: 'INR';
  createdAt: Date;
}

export interface ApiError {
  code: string;
  message: string;
}

export interface IdempotencyKeyDocument {
  _id?: ObjectId;
  key: string;
  statusCode: number;
  response: unknown;
  createdAt: Date;
  expiresAt: Date;
}
