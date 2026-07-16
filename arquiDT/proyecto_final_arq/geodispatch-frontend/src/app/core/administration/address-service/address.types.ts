export interface Address {
    id: string;
    idUser: string;
    address: string;
    addressAs?: string;
    landmark?: string;
    locality?: string;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
    status?: 'A' | 'I';
    createdAt?: string;
    updatedAt?: string;
}

export interface AddressResponse {
    data: Address[];
    total: number;
    page: number;
    limit: number;
}

export interface CreateAddressPayload {
    idUser: string;
    address: string;
    addressAs?: string;
    landmark?: string;
    locality?: string;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
}

export type UpdateAddressPayload = Partial<CreateAddressPayload>;