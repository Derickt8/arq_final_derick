export interface IMenus {
  id?: string;
  idModule: string;
  idParentMenu?: string | null;
  label: string;
  alias: string;
  status: string;
  isRegistered?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  module?: any;
  parent?: IMenus;
  children?: IMenus[];
  permissions?: any[];
}
