import type { BureauResponseDTO, ApplicationQueueItem, CustomerDTO } from '@meridian/shared-types';

export interface DashboardState {
  selectedApplicantId: string | null;
  customer: CustomerDTO | null;
  bureauReport: BureauResponseDTO | null;
  queue: ApplicationQueueItem[];
}
