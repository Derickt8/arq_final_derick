import { Routes } from '@angular/router';
import {ListUsers} from "@/app/domains/administration/users/list-users/list-users";

export default [
  {
    path: 'list-users',
    component: ListUsers,
  },
] as Routes;
