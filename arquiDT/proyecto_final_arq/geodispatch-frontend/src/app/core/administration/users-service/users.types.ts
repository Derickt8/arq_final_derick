import { PaginationResponse } from "@/app/core/utils/pagination.interface";
import { Status } from "@/app/core/utils/status.interface";

export interface Company {
    id: string;
    identification: string;
    name: string;
    description?: string;
    status: Status;
    createdAt: string;
    updatedAt: string;
}

export interface User {
    id: string;
    idCompany: string;
    company?: Company;
    idUserManager?: string | null;
    userManager?: User | null;
    username: string;
    mail: string;
    firstName: string;
    lastName: string;
    identification?: string;
    countryCode?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    profilePic?: string;
    profilePicDriveId?: string;
    isMobileUser: boolean;
    isMobileVerified: boolean;
    mobileVerificationStatus: string;
    mobileVerifiedAt?: string;
    codeTemp?: string | null;
    status: Status;
    createdAt: string;
    updatedAt: string;
    userRoles?: any[];
}

export type UsersResponse = PaginationResponse<User>;
