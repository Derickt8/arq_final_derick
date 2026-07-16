export interface IAddress {
  id?: string;
  idUser?: string;
  fullName?: string;
  streetAddress?: string;
  secondaryAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  phone?: string;
  isDefault?: boolean;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
