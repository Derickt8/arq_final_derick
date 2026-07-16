import { ICompany } from './company.interface';

export interface IUser {
  id?: string;
  idCompany: string;
  company?: ICompany;
  idUserManager?: string;
  rol: string;
  username: string;
  firstName: string;
  lastName: string;
  identification: string;
  password?: string;
  mail: string;
  mobil: string;
  phoneNumber?: string;
  address?: string;
  dateOfBirth?: string | Date;
  codeTemp?: string | null;
  status: string;
  isRecord: string;
  createdAt?: Date;
  updatedAt?: Date;
}
