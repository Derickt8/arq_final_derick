import { Request } from 'express';

export interface RequestWithUserDto extends Request {
    user: {
        sub: string;
        email?: string;
        app?: string;
    };
}