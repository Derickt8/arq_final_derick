import { PaginationResponse} from "@/app/core/utils/pagination.interface";
import {Status} from "@/app/core/utils/status.interface";

export interface Role {
    id: string;
    idApplication: string;
    application: Application;
    name: string;
    description: string;
    status: Status;
    createdAt: string;
    updatedAt: string;
}

export interface Application {
    id: string;
    idCompany: string;
    name: string;
    alias: string;
    description: string;
    settings: Record<string, unknown>;
    status: Status;
    createdAt: string;
    updatedAt: string;
}

export type RolesResponse = PaginationResponse<Role>;