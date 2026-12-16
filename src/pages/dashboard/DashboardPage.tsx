import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccountStore } from '../../stores/accountStore'
import { ProjectCard } from '../../components/ui/ProjectCard'
import { useAppDialog } from '../../components/ui/AppDialog'
import type { AccountDto } from '../../types'
import { accountService, transactionService } from '../../services/accountService'
import { detectLanguage, type AppLanguage } from '../../lib/locale'

const DEMO_LABELS = {
  pt: {
    project: 'Renovação da cozinha',
    painting: 'Pinturas',
    tiles: 'Substituição dos azulejos',
    flooring: 'Substituição do pavimento',
    cabinets: 'Móveis e balcão',
    largeAppliances: 'Electrodomésticos grandes',
    smallAppliances: 'Electrodomésticos de bancada',
    lighting: 'Iluminação',
    ceiling: 'Teto',
    walls: 'Paredes',
    whitePaint: 'Tinta branca',
    antiMouldPaint: 'Tinta antifungos e antibolores',
    labour: 'Mão de obra',
    tilesPurchase: 'Azulejos 40m2',
    tilesLabour: 'Mão de obra 40m2',
  },
  en: {
    project: 'Kitchen renovation',
    painting: 'Painting',
    tiles: 'Tile replacement',
    flooring: 'Flooring replacement',
    cabinets: 'Cabinets and countertop',
    largeAppliances: 'Large appliances',
    smallAppliances: 'Countertop appliances',
    lighting: 'Lighting',
    ceiling: 'Ceiling',
    walls: 'Walls',
    whitePaint: 'White paint',
    antiMouldPaint: 'Anti-mould paint',
    labour: 'Labour',
    tilesPurchase: 'Tiles 40m2',
    tilesLabour: 'Tiling labour 40m2',
  },
} satisfies Record<AppLanguage, Record<string, string>>

export function DashboardPage() {
  const { projects, projectsLoading, error, fetchProjects } = useAccountStore()
  const navigate = useNavigate()
  const { confirm, alert } = useAppDialog()
  const [creatingDemo, setCreatingDemo] = useState(false)
  const [demoError, setDemoError] = useState<string | null>(null)

  function handleOpenProject(id: string) {
    navigate(`/projects/${id}`)
  }

  function handleEditProject(id: string) {
    navigate(`/projects/${id}/edit`)
  }

  async function handleDeleteProject(project: AccountDto) {
    const confirmed = await confirm(
      `Delete "${project.name}" with all its accounts and expenses? This cannot be undone.`,
      { title: 'Delete project', confirmLabel: 'Delete', cancelLabel: 'Cancel' }
    )
    if (!confirmed) return

    try {
      await accountService.deleteAccount(project.id)
      await fetchProjects()
    } catch (e) {
      console.error('Delete project failed', e)
      await alert('Failed to delete project. Please try again.', { title: 'Delete project' })
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  async function handleCreateDemoProject() {
    if (creatingDemo) return

    setCreatingDemo(true)
    setDemoError(null)

    try {
      const today = new Date().toISOString().slice(0, 10) + 'T00:00:00Z'
      const nextProjectNumber = projects.length + 1
      const label = DEMO_LABELS[detectLanguage()]

      const project = await accountService.createAccount({
        name: `${label.project} - ${nextProjectNumber}`,
        referenceValue: 5000,
      })

      const createAccount = (name: string, parentAccountId?: string) =>
        accountService.createAccount({ name, referenceValue: 0, parentAccountId })

      const createTransaction = (accountId: string, description: string, amount: number) =>
        transactionService.createTransaction({ accountId, description, amount, transactionDate: today })

      const painting = await createAccount(label.painting, project.id)
      const tiles = await createAccount(label.tiles, project.id)
      await createAccount(label.flooring, project.id)
      await createAccount(label.cabinets, project.id)
      await createAccount(label.largeAppliances, project.id)
      await createAccount(label.smallAppliances, project.id)
      await createAccount(label.lighting, project.id)

      const ceiling = await createAccount(label.ceiling, painting.id)
      const walls = await createAccount(label.walls, painting.id)

      await createTransaction(ceiling.id, label.whitePaint, 450)
      await createTransaction(walls.id, label.antiMouldPaint, 670)
      await createTransaction(painting.id, label.labour, 300)
      await createTransaction(tiles.id, label.tilesPurchase, 800)
      await createTransaction(tiles.id, label.tilesLabour, 500)

      await fetchProjects()
      navigate(`/projects/${project.id}`)
    } catch (e) {
      console.error('Create demo project failed', e)
      setDemoError('Failed to create demo project. Please try again.')
    } finally {
      setCreatingDemo(false)
    }
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">Select a project to view its budget tree.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCreateDemoProject}
            disabled={creatingDemo || projectsLoading}
            className="rounded-lg border border-indigo-300 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
          >
            {creatingDemo ? 'Creating demo…' : 'Get demo project'}
          </button>
          <button
            onClick={() => navigate('/projects/new')}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + New Project
          </button>
        </div>
      </div>

      {demoError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {demoError}
        </div>
      )}

      {projectsLoading && (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {!projectsLoading && !error && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 py-20 text-center">
          <p className="text-gray-400">No projects yet.</p>
          <div className="mt-4 flex items-center gap-4">
            <button
              onClick={handleCreateDemoProject}
              disabled={creatingDemo || projectsLoading}
              className="text-sm font-medium text-indigo-600 hover:underline disabled:opacity-50"
            >
              {creatingDemo ? 'Creating demo…' : 'Get demo project'}
            </button>
            <button
              onClick={() => navigate('/projects/new')}
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              Create your first project
            </button>
          </div>
        </div>
      )}

      {!projectsLoading && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onOpen={handleOpenProject}
              onEdit={handleEditProject}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      )}
    </div>
  )
}
