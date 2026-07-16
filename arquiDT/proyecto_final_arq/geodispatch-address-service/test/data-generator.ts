import { faker } from '@faker-js/faker';

export interface Customer {
  ruc?: string;
  identification?: string;
  idCompany: string;
  businessName: string;
  mobile: string;
  phone: string;
  address: string;
  type: string;
  isCustomer: boolean;
  idProvider: boolean;
  isEmployee: boolean;
  isCorporate: boolean;
  coupon: boolean;
  mail: string;
  isSeller: boolean;
  isForeign: boolean;
  percentageDiscount: string;
  customerAdditional1: string;
  customerAdditional2: string;
  customerAdditional3: string;
  customerAdditional4: string;
  providerAdditional1: string;
  providerAdditional2: string;
  providerAdditional3: string;
  providerAdditional4: string;
  idBank: string;
  typeAccount: string;
  cardNumber: string;
  tradeName: string;
  source: string;
  status: string;
}

export const generateCustomer = (
  type: 'ruc' | 'identification',
  overrides: Partial<Customer> = {},
): Customer => {
  return {
    ...(type === 'ruc'
      ? { ruc: faker.string.numeric(13) }
      : { identification: faker.string.numeric(10) }),
    idCompany: faker.string.uuid(),
    businessName: faker.company.name(),
    mobile: `09${faker.string.numeric(8)}`,
    phone: `0${faker.string.numeric(7)}`,
    address: faker.location.street(),
    type: faker.helpers.arrayElement(['N', 'J', 'I', 'P']),
    isCustomer: faker.datatype.boolean(),
    idProvider: faker.datatype.boolean(),
    isEmployee: faker.datatype.boolean(),
    isCorporate: faker.datatype.boolean(),
    coupon: faker.datatype.boolean(),
    mail: faker.internet.email().trim().toLowerCase(),
    isSeller: faker.datatype.boolean(),
    isForeign: faker.datatype.boolean(),
    percentageDiscount: faker.number.int({ min: 0, max: 100 }).toString(),
    customerAdditional1: faker.lorem.paragraph(),
    customerAdditional2: faker.lorem.paragraph(),
    customerAdditional3: faker.lorem.paragraph(),
    customerAdditional4: faker.lorem.paragraph(),
    providerAdditional1: faker.lorem.paragraph(),
    providerAdditional2: faker.lorem.paragraph(),
    providerAdditional3: faker.lorem.paragraph(),
    providerAdditional4: faker.lorem.paragraph(),
    idBank: faker.string.uuid(),
    typeAccount: faker.helpers.arrayElement(['Savings', 'Current', 'Fixed']),
    cardNumber: faker.finance.creditCardNumber(),
    tradeName: faker.company.name(),
    source: faker.helpers.arrayElement(['Web', 'App', 'POS', 'API']),
    status: faker.helpers.arrayElement(['A', 'I']),
    ...overrides,
  };
};

export const generateMultipleCustomers = (
  count: number,
  type: 'ruc' | 'identification',
  overrides: Partial<Customer> = {},
): Customer[] => {
  return Array.from({ length: count }, () => generateCustomer(type, overrides));
};
