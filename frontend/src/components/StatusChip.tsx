import { Chip } from '@mui/material';
import type { WithdrawalStatus } from '../types';

const STATUS_COLOR: Record<
  WithdrawalStatus,
  'default' | 'warning' | 'info' | 'success' | 'error'
> = {
  PENDING: 'warning',
  APPROVED: 'info',
  IN_DISPATCH: 'info',
  COMPLETED: 'success',
  REJECTED: 'error',
};

export function StatusChip({ status }: { status: WithdrawalStatus }) {
  return (
    <Chip
      label={status.replace('_', ' ')}
      color={STATUS_COLOR[status] ?? 'default'}
      size="small"
    />
  );
}
