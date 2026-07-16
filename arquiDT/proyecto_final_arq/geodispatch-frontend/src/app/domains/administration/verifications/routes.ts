import { Routes } from '@angular/router';
import { ListVerifications } from '@/app/domains/administration/verifications/list-verifications/list-verifications';

export default [
  {
    path: 'list-verifications',
    component: ListVerifications,
  },
] as Routes;
