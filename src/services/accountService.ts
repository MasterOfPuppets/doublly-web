import { api } from './api'
import type { AccountDto, AccountTreeDto, TransactionDto } from '../types'

export const accountService = {
  getProjects: () => api.get<AccountDto[]>('/accounts/projects'),

  getAccountTree: (id: string) => api.get<AccountTreeDto>(`/accounts/${id}/tree`),

  getAccountById: (id: string) => api.get<AccountDto>(`/accounts/${id}`),

  createAccount: (data: { name: string; parentAccountId?: string; referenceValue?: number; timezone?: string }) =>
    api.post<AccountDto>('/accounts', data),

  updateAccount: (id: string, data: { name?: string; referenceValue?: number; timezone?: string; nodeState?: { branchOpen: boolean } }) =>
    api.patch<AccountDto>(`/accounts/${id}`, data),

  moveAccount: (id: string, newParentAccountId?: string) => {
    const qs = newParentAccountId ? `?newParentAccountId=${newParentAccountId}` : ''
    return api.patch<AccountDto>(`/accounts/${id}/move${qs}`, {})
  },

  deleteAccount: (id: string) => api.delete<void>(`/accounts/${id}`),

  reorderAccounts: (parentAccountId: string, orderedIds: string[]) =>
    api.patch<void>('/accounts/reorder', { parentAccountId, orderedIds }),

  transformTransactionToAccount: (transactionId: string) =>
    api.post<AccountDto>(`/accounts/from-transaction/${transactionId}`, {}),

  consolidateToTransaction: (accountId: string) =>
    api.post<TransactionDto>(`/accounts/${accountId}/consolidate`, {}),
}

export const transactionService = {
  createTransaction: (data: { accountId: string; amount: number; transactionDate: string; description?: string }) =>
    api.post<TransactionDto>('/transactions', data),

  updateTransaction: (id: string, data: { amount?: number; transactionDate?: string; description?: string; accountId?: string }) =>
    api.patch<TransactionDto>(`/transactions/${id}`, data),

  deleteTransaction: (id: string) => api.delete<void>(`/transactions/${id}`),

  revertConsolidation: (id: string) => api.post<void>(`/transactions/${id}/revert-consolidation`, {}),
}
