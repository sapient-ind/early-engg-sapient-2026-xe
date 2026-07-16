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
  _id?: string;
  name: string;
  pan: string;
  dob: string;
  address: { line1: string; city: string; pincode: string };
  kycStatus: 'pending' | 'verified' | 'rejected';
  createdAt: Date;
}

export interface AccountDocument {
  _id?: string;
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
