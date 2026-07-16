export interface IModule {
  id?: string;
  idApplication: string;
  name: string;
  alias: string;
  description?: string;
  status: string;
  isRegistered?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  application?: any;
  menus?: any[];
}
