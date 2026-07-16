import { IUser } from './user.interface';
import { IApplication } from './application.interface';

export interface ICompany {
  id?: string;
  businessName?: string;
  identification?: string;
  address?: string;
  mobile?: string;
  phone?: string;
  mail?: string;
  web?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  pathLogo?: string | null;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
  users?: IUser[];
  applications?: IApplication[];
}
