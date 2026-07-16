import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { faker } from "@faker-js/faker";
import { DataSource, Repository } from "typeorm";
import { TypeOrmModule, getRepositoryToken } from "@nestjs/typeorm";
import { AppModule } from "../../app.module";
import { SeedService } from "../../seed/seed.service";
import { AddressSchema } from "../../common/schemas/address.schema";

type AddressResponseBody = {
  id: string;
  idUser: string;
  fullName: string;
  streetAddress: string;
  secondaryAddress?: string;
  city: string;
  state: string;
  zipCode?: string;
  phone: string;
  isDefault: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type PaginatedAddressResponseBody = {
  data: AddressResponseBody[];
  total: number;
  page: number;
  limit: number;
};

describe("Address E2E", () => {
  let app: INestApplication;
  let seedService: SeedService;
  let dataSource: DataSource;
  let httpServer: Parameters<typeof request>[0];

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
        TypeOrmModule.forFeature([
          AddressSchema,
        ]),
      ],
      providers: [SeedService],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    httpServer = app.getHttpServer() as Parameters<typeof request>[0];
    seedService = moduleRef.get<SeedService>(SeedService);
    dataSource = moduleRef.get<DataSource>(DataSource);

    await dataSource.query('TRUNCATE TABLE "security"."company" CASCADE');
    await seedService.run();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it("Should create an address", async () => {
    // const address = {
    //   idUser: faker.string.uuid(),
    //   fullName: faker.person.fullName().toUpperCase(),
    //   streetAddress: faker.location.streetAddress().toUpperCase(),
    //   secondaryAddress: faker.location.secondaryAddress().toUpperCase(),
    //   city: faker.location.city().toUpperCase(),
    //   state: faker.location.state().toUpperCase(),
    //   zipCode: faker.location.zipCode(),
    //   phone: faker.string.numeric(10),
    //   isDefault: true,
    //   status: "A",
    // };
    // const response = await request(httpServer)
    //   .post("/api/v1/address/create")
    //   .set("Accept", "application/json")
    //   .set("Content-Type", "application/json")
    //   .send(address);
    // const responseBody = response.body as AddressResponseBody;
    // if (response.status !== 201) {
    //   console.log("Status inesperado:", response.status);
    //   console.log("Body:", response.body);
    // }
    // expect(response.status).toBe(201);
    // expect(responseBody.idUser).toBe(address.idUser);
  });
});
