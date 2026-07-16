import {Status} from "@/app/core/utils/status.interface";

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
export interface Company {
    id: string;
    identification: string;
    name: string;
    description?: string;
    status: Status;
    createdAt: string;
    updatedAt: string;
}