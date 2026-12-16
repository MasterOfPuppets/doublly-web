import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useAccountStore } from '../../stores/accountStore'
import { accountService, transactionService } from '../../services/accountService'
import { AccountTreeNode } from '../../components/ui/AccountTreeNode'
import { formatCurrencyEUR } from '../../lib/currency'
import type { AccountTreeDto, TransactionDto } from '../../types'

function findNode(tree: AccountTreeDto, id: string): AccountTreeDto | null {
  if (tree.id === id) return tree
  for (const child of tree.subAccounts) {
    const found = findNode(child, id)
    if (found) return found
  }
  return null
}

function findTransaction(tree: AccountTreeDto, id: string): TransactionDto | null {
  for (const tx of tree.transactions) {
    if (tx.id === id) return tx
  }
  for (const child of tree.subAccounts) {
    const found = findTransaction(child, id)
    if (found) return found
  }
  return null
}

export function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const { selectedTree, treeLoading, error, fetchTree, clearTree } = useAccountStore()
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  useEffect(() => {
    if (id) fetchTree(id)
    return () => clearTree()
  }, [id])

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id))
  }

  async function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over || !selectedTree || active.id === over.id) return

    const activeId = String(active.id)
    const overId = String(over.id)

    // Only handle drops onto "into:" zones (reparent)
    if (!overId.startsWith('into:')) return
    const targetParentId = overId.replace('into:', '')

    // Transaction drag → move to another account
    if (activeId.startsWith('tx:')) {
      const txId = activeId.replace('tx:', '')
      if (txId === targetParentId) return
      try {
        await transactionService.updateTransaction(txId, { accountId: targetParentId })
        await fetchTree(id!)
      } catch (e) {
        console.error('Move transaction failed', e)
      }
      return
    }

    // Account drag → reparent into target
    if (activeId === targetParentId) return
    try {
      await accountService.moveAccount(activeId, targetParentId)
      await fetchTree(id!)
    } catch (e) {
      console.error('Move account failed', e)
    }
  }

  const activeNode = activeId && selectedTree ? findNode(selectedTree, activeId) : null
  const activeTxId = activeId?.startsWith('tx:') ? activeId.replace('tx:', '') : null
  const activeTx = activeTxId && selectedTree ? findTransaction(selectedTree, activeTxId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div>
        {treeLoading && !selectedTree && (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        {selectedTree && (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">{selectedTree.name}</h1>
            </div>
            <div className={`relative transition-opacity duration-200 ${treeLoading ? 'opacity-70' : 'opacity-100'}`}>
              {treeLoading && (
                <div className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-white/40" />
              )}
              <div className="space-y-2">
                <AccountTreeNode node={selectedTree} projectId={id!} depth={0} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Drag overlay — ghost of dragged item */}
      <DragOverlay dropAnimation={null}>
        {activeNode && (
          <div className="flex items-center gap-2 rounded-xl border border-indigo-300 bg-white px-4 py-3 opacity-90 shadow-xl">
            <span className="text-gray-300">⠿</span>
            <span className="font-medium text-gray-900">{activeNode.name}</span>
          </div>
        )}
        {activeTx && (
          <div className="flex items-center gap-4 rounded-lg border border-indigo-300 bg-white px-4 py-2.5 text-sm opacity-90 shadow-xl">
            <span className="text-gray-300">⠿</span>
            <span className="text-gray-600">{activeTx.description ?? '—'}</span>
            <span className="font-semibold text-gray-800">{formatCurrencyEUR(activeTx.amount)}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}