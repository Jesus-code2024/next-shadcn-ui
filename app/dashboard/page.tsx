"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TasksTable, type TasksTableRow } from "@/components/TasksTable"

type ProjectStatus = "Planificado" | "En progreso" | "En revisión" | "Completado"

type Project = {
  id: string
  title: string
  description: string
  status: ProjectStatus
  progress: number
  dueDate?: string
  teamMemberIds: string[]
  createdAt: string
}

type TeamMember = {
  id: string
  userId: string
  role: string
  name: string
  email: string
  position: string
  birthdate?: string
  phone: string
  projectId?: string
  isActive: boolean
}

type TaskStatus = "Pendiente" | "En progreso" | "Completado"
type TaskPriority = "Baja" | "Media" | "Alta" | "Urgente"

type Task = {
  id: string
  description: string
  projectId: string
  status: TaskStatus
  priority: TaskPriority
  userId: string
  dateline: string
}

type ActivityEntry = {
  id: string
  entity: "Proyecto" | "Tarea" | "Equipo" | "Configuración"
  description: string
  timestamp: string
}

type SettingsState = {
  language: string
  timezone: string
  notificationsEmail: boolean
  notificationsPush: boolean
  weeklyDigest: boolean
  dashboardDensity: "Cómodo" | "Compacto"
  themeMode: "Claro" | "Oscuro"
}

const PROJECT_IDS = {
  ecommerce: "project-ecommerce",
  mobile: "project-mobile",
  analytics: "project-analytics",
  gateway: "project-gateway",
  design: "project-design",
} as const

const TEAM_IDS = {
  maria: "member-maria",
  juan: "member-juan",
  ana: "member-ana",
  carlos: "member-carlos",
  laura: "member-laura",
  pedro: "member-pedro",
} as const

const initialProjects: Project[] = [
  {
    id: PROJECT_IDS.ecommerce,
    title: "E-commerce Platform",
    description: "Plataforma de comercio electrónico con catálogos dinámicos y pagos integrados.",
    status: "En progreso",
    progress: 68,
    dueDate: new Date(2026, 0, 20).toISOString(),
    teamMemberIds: [TEAM_IDS.maria, TEAM_IDS.juan, TEAM_IDS.laura],
    createdAt: new Date(2025, 5, 14).toISOString(),
  },
  {
    id: PROJECT_IDS.mobile,
    title: "Mobile Banking App",
    description: "Aplicación móvil para banca digital con autenticación biométrica.",
    status: "En revisión",
    progress: 82,
    dueDate: new Date(2025, 11, 5).toISOString(),
    teamMemberIds: [TEAM_IDS.ana, TEAM_IDS.pedro],
    createdAt: new Date(2025, 3, 28).toISOString(),
  },
  {
    id: PROJECT_IDS.analytics,
    title: "Dashboard Analytics",
    description: "Panel de métricas en tiempo real para equipos de marketing.",
    status: "Planificado",
    progress: 18,
    dueDate: undefined,
    teamMemberIds: [TEAM_IDS.carlos, TEAM_IDS.laura],
    createdAt: new Date(2025, 8, 2).toISOString(),
  },
  {
    id: PROJECT_IDS.gateway,
    title: "API Gateway",
    description: "Orquestador para microservicios con monitoreo centralizado.",
    status: "En progreso",
    progress: 45,
    dueDate: new Date(2026, 2, 10).toISOString(),
    teamMemberIds: [TEAM_IDS.juan, TEAM_IDS.carlos],
    createdAt: new Date(2025, 6, 9).toISOString(),
  },
  {
    id: PROJECT_IDS.design,
    title: "Design System",
    description: "Librería de componentes accesibles compartida por toda la organización.",
    status: "Completado",
    progress: 100,
    dueDate: new Date(2025, 8, 30).toISOString(),
    teamMemberIds: [TEAM_IDS.ana, TEAM_IDS.maria],
    createdAt: new Date(2025, 1, 19).toISOString(),
  },
]

const initialTeam: TeamMember[] = [
  {
    id: TEAM_IDS.maria,
    userId: "USR-1001",
    role: "Frontend",
    name: "María García",
    email: "maria@example.com",
    position: "Frontend Developer",
    birthdate: new Date(1994, 10, 12).toISOString(),
    phone: "+51 999 111 222",
    projectId: PROJECT_IDS.ecommerce,
    isActive: true,
  },
  {
    id: TEAM_IDS.juan,
    userId: "USR-1002",
    role: "Backend",
    name: "Juan Pérez",
    email: "juan@example.com",
    position: "Backend Developer",
    birthdate: new Date(1991, 3, 3).toISOString(),
    phone: "+51 987 333 444",
    projectId: PROJECT_IDS.gateway,
    isActive: true,
  },
  {
    id: TEAM_IDS.ana,
    userId: "USR-1003",
    role: "Diseño",
    name: "Ana López",
    email: "ana@example.com",
    position: "UI/UX Designer",
    birthdate: new Date(1996, 5, 21).toISOString(),
    phone: "+51 955 777 888",
    projectId: PROJECT_IDS.mobile,
    isActive: true,
  },
  {
    id: TEAM_IDS.carlos,
    userId: "USR-1004",
    role: "DevOps",
    name: "Carlos Ruiz",
    email: "carlos@example.com",
    position: "DevOps Engineer",
    birthdate: new Date(1988, 9, 9).toISOString(),
    phone: "+51 912 456 789",
    projectId: PROJECT_IDS.gateway,
    isActive: true,
  },
  {
    id: TEAM_IDS.laura,
    userId: "USR-1005",
    role: "Gestión",
    name: "Laura Martínez",
    email: "laura@example.com",
    position: "Project Manager",
    birthdate: new Date(1990, 1, 15).toISOString(),
    phone: "+51 901 654 321",
    projectId: PROJECT_IDS.ecommerce,
    isActive: true,
  },
  {
    id: TEAM_IDS.pedro,
    userId: "USR-1006",
    role: "QA",
    name: "Pedro Ramos",
    email: "pedro@example.com",
    position: "QA Analyst",
    birthdate: new Date(1998, 7, 2).toISOString(),
    phone: "+51 930 222 333",
    projectId: PROJECT_IDS.mobile,
    isActive: false,
  },
]

const initialTasks: Task[] = [
  {
    id: "task-1",
    description: "Integrar pasarela de pagos",
    projectId: PROJECT_IDS.ecommerce,
    status: "En progreso",
    priority: "Alta",
    userId: TEAM_IDS.maria,
    dateline: new Date(2025, 10, 25).toISOString(),
  },
  {
    id: "task-2",
    description: "Diseñar pantalla de onboarding",
    projectId: PROJECT_IDS.mobile,
    status: "Pendiente",
    priority: "Media",
    userId: TEAM_IDS.ana,
    dateline: new Date(2025, 10, 28).toISOString(),
  },
  {
    id: "task-3",
    description: "Configurar pipeline de despliegue",
    projectId: PROJECT_IDS.gateway,
    status: "En progreso",
    priority: "Urgente",
    userId: TEAM_IDS.carlos,
    dateline: new Date(2025, 10, 20).toISOString(),
  },
  {
    id: "task-4",
    description: "Revisar accesibilidad del design system",
    projectId: PROJECT_IDS.design,
    status: "Completado",
    priority: "Alta",
    userId: TEAM_IDS.ana,
    dateline: new Date(2025, 8, 30).toISOString(),
  },
  {
    id: "task-5",
    description: "Crear métricas de marketing",
    projectId: PROJECT_IDS.analytics,
    status: "Pendiente",
    priority: "Baja",
    userId: TEAM_IDS.laura,
    dateline: new Date(2025, 11, 15).toISOString(),
  },
  {
    id: "task-6",
    description: "Actualizar documentación de API",
    projectId: PROJECT_IDS.gateway,
    status: "Completado",
    priority: "Media",
    userId: TEAM_IDS.juan,
    dateline: new Date(2025, 9, 5).toISOString(),
  },
]

const initialActivity: ActivityEntry[] = [
  {
    id: "activity-1",
    entity: "Tarea",
    description: "Carlos Ruiz avanzó la configuración del pipeline.",
    timestamp: new Date(2025, 10, 2, 10, 15).toISOString(),
  },
  {
    id: "activity-2",
    entity: "Proyecto",
    description: "Se actualizó el avance del proyecto E-commerce Platform.",
    timestamp: new Date(2025, 10, 2, 9, 30).toISOString(),
  },
  {
    id: "activity-3",
    entity: "Equipo",
    description: "Se incorporó a Pedro Ramos al equipo Mobile Banking.",
    timestamp: new Date(2025, 10, 1, 16, 45).toISOString(),
  },
]

const ACTION_MESSAGES: Record<string, string> = {
  "project-save": "Guardando proyecto…",
  "project-delete": "Eliminando proyecto…",
  "team-save": "Guardando miembro…",
  "team-delete": "Eliminando miembro…",
  "task-save": "Guardando tarea…",
  "task-delete": "Eliminando tarea…",
  "settings-save": "Guardando configuración…",
}

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
})

const formatDate = (value?: string) => (value ? dateFormatter.format(new Date(value)) : "Sin fecha")

const textareaStyles = "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 w-full min-h-[96px] resize-y rounded-md border bg-background px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none"

const generateId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10)

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeam)
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>(initialActivity)

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialProjects[0]?.id ?? null)

  const [projectForm, setProjectForm] = useState<{
    title: string
    description: string
    status: ProjectStatus
    progress: number
    dueDate?: Date
  }>({
    title: "",
    description: "",
    status: "Planificado",
    progress: 0,
    dueDate: undefined,
  })
  const [projectFormMembers, setProjectFormMembers] = useState<string[]>([])
  const [projectFormError, setProjectFormError] = useState<string | null>(null)
  const [projectSuccess, setProjectSuccess] = useState<string | null>(null)

  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [teamForm, setTeamForm] = useState<{
    userId: string
    role: string
    name: string
    email: string
    position: string
    birthdate?: Date
    phone: string
    projectId?: string
    isActive: boolean
  }>({
    userId: "",
    role: "",
    name: "",
    email: "",
    position: "",
    birthdate: undefined,
    phone: "",
    projectId: undefined,
    isActive: true,
  })
  const [teamFormError, setTeamFormError] = useState<string | null>(null)
  const [teamSuccess, setTeamSuccess] = useState<string | null>(null)

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [taskForm, setTaskForm] = useState<{
    description: string
    projectId: string
    status: TaskStatus
    priority: TaskPriority
    userId: string
    dateline?: Date
  }>({
    description: "",
    projectId: "",
    status: "Pendiente",
    priority: "Media",
    userId: "",
    dateline: undefined,
  })
  const [taskFormError, setTaskFormError] = useState<string | null>(null)
  const [taskSuccess, setTaskSuccess] = useState<string | null>(null)

  const [taskPage, setTaskPage] = useState(1)
  const pageSize = 5

  const [settingsForm, setSettingsForm] = useState<SettingsState>({
    language: "es",
    timezone: "GMT-5",
    notificationsEmail: true,
    notificationsPush: false,
    weeklyDigest: true,
    dashboardDensity: "Cómodo",
    themeMode: "Claro",
  })
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null)

  const pendingTimeout = useRef<number | null>(null)
  const [pendingState, setPendingState] = useState<{ key: string; message: string } | null>(null)

  useEffect(() => {
    return () => {
      if (pendingTimeout.current) {
        window.clearTimeout(pendingTimeout.current)
      }
    }
  }, [])

  const simulateRequest = useCallback((actionKey: string, callback: () => void) => {
    if (pendingTimeout.current) {
      window.clearTimeout(pendingTimeout.current)
    }
    const baseKey = actionKey.split(":")[0]
    const message = ACTION_MESSAGES[baseKey] ?? "Procesando…"
    setPendingState({ key: actionKey, message })
    pendingTimeout.current = window.setTimeout(() => {
      callback()
      setPendingState(null)
      pendingTimeout.current = null
    }, 750)
  }, [])

  const pushActivity = useCallback((entry: Pick<ActivityEntry, "entity" | "description">) => {
    setActivityLog((logs) => {
      const next: ActivityEntry = {
        id: generateId(),
        entity: entry.entity,
        description: entry.description,
        timestamp: new Date().toISOString(),
      }
      return [next, ...logs].slice(0, 12)
    })
  }, [])

  const projectLookup = useMemo(() => {
    return projects.reduce<Record<string, Project>>((acc, project) => {
      acc[project.id] = project
      return acc
    }, {})
  }, [projects])

  const memberLookup = useMemo(() => {
    return teamMembers.reduce<Record<string, TeamMember>>((acc, member) => {
      acc[member.id] = member
      return acc
    }, {})
  }, [teamMembers])

  const overviewMetrics = useMemo(() => {
    const totalProjects = projects.length
    const completedTasks = tasks.filter((task) => task.status === "Completado").length
    const hoursWorked = tasks.reduce((total, task) => {
      if (task.status === "Completado") return total + 6
      if (task.status === "En progreso") return total + 4
      return total + 1
    }, 0)
    const activeMembers = teamMembers.filter((member) => member.isActive).length
    return { totalProjects, completedTasks, hoursWorked, activeMembers }
  }, [projects, tasks, teamMembers])

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((task) => task.status !== "Completado")
      .slice()
      .sort((a, b) => new Date(a.dateline).getTime() - new Date(b.dateline).getTime())
      .slice(0, 4)
  }, [tasks])

  const totalTaskPages = Math.max(1, Math.ceil(tasks.length / pageSize))

  const effectiveTaskPage = Math.max(1, Math.min(taskPage, totalTaskPages))

  const paginatedTasks = useMemo(() => {
    const start = (effectiveTaskPage - 1) * pageSize
    return tasks.slice(start, start + pageSize)
  }, [tasks, effectiveTaskPage])

  const selectedProject = selectedProjectId ? projectLookup[selectedProjectId] ?? null : null

  const handleProjectMemberToggle = (memberId: string) => {
    setProjectFormMembers((value) =>
      value.includes(memberId) ? value.filter((id) => id !== memberId) : [...value, memberId]
    )
  }

  const handleProjectSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProjectFormError(null)
    setProjectSuccess(null)

    if (!projectForm.title.trim()) {
      setProjectFormError("El nombre del proyecto es obligatorio.")
      return
    }
    if (!projectForm.description.trim()) {
      setProjectFormError("La descripción es obligatoria.")
      return
    }
    if (Number.isNaN(projectForm.progress) || projectForm.progress < 0 || projectForm.progress > 100) {
      setProjectFormError("El progreso debe estar entre 0 y 100.")
      return
    }

    simulateRequest("project-save", () => {
      const newProject: Project = {
        id: generateId(),
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        status: projectForm.status,
        progress: Math.round(projectForm.progress),
        dueDate: projectForm.dueDate?.toISOString(),
        teamMemberIds: projectFormMembers,
        createdAt: new Date().toISOString(),
      }
      setProjects((prev) => [...prev, newProject])
      setProjectForm({ title: "", description: "", status: "Planificado", progress: 0, dueDate: undefined })
      setProjectFormMembers([])
      setSelectedProjectId(newProject.id)
      setProjectSuccess(`Proyecto "${newProject.title}" creado correctamente.`)
      pushActivity({ entity: "Proyecto", description: `Se creó el proyecto "${newProject.title}".` })
    })
  }

  const handleProjectDelete = (projectId: string) => {
    const project = projectLookup[projectId]
    if (!project) return
    simulateRequest(`project-delete:${projectId}`, () => {
      const remainingProjects = projects.filter((item) => item.id !== projectId)
      setProjects(remainingProjects)
      const tasksAfterRemoval = tasks.filter((task) => task.projectId !== projectId)
      setTasks(tasksAfterRemoval)
      setTaskPage((page) => {
        const totalPages = Math.max(1, Math.ceil(tasksAfterRemoval.length / pageSize))
        return Math.min(page, totalPages)
      })
      setTeamMembers((prev) =>
        prev.map((member) => (member.projectId === projectId ? { ...member, projectId: undefined } : member))
      )
      if (selectedProjectId === projectId) {
        setSelectedProjectId(remainingProjects[0]?.id ?? null)
      }
      pushActivity({ entity: "Proyecto", description: `Se eliminó el proyecto "${project.title}".` })
    })
  }

  const handleMemberSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTeamFormError(null)
    setTeamSuccess(null)

    if (!teamForm.userId.trim()) {
      setTeamFormError("El código de usuario es obligatorio.")
      return
    }
    if (!teamForm.name.trim()) {
      setTeamFormError("El nombre es obligatorio.")
      return
    }
    if (!teamForm.email.trim()) {
      setTeamFormError("El correo electrónico es obligatorio.")
      return
    }

    const isEditing = Boolean(editingMemberId)
    const actionKey = isEditing ? `team-save:${editingMemberId}` : "team-save"

    simulateRequest(actionKey, () => {
      const payload: TeamMember = {
        id: editingMemberId ?? generateId(),
        userId: teamForm.userId.trim(),
        role: teamForm.role.trim(),
        name: teamForm.name.trim(),
        email: teamForm.email.trim(),
        position: teamForm.position.trim(),
        birthdate: teamForm.birthdate?.toISOString(),
        phone: teamForm.phone.trim(),
        projectId: teamForm.projectId || undefined,
        isActive: teamForm.isActive,
      }

      setTeamMembers((prev) => {
        if (isEditing) {
          return prev.map((member) => (member.id === payload.id ? payload : member))
        }
        return [...prev, payload]
      })

      if (teamForm.projectId && !projectLookup[teamForm.projectId]?.teamMemberIds.includes(payload.id)) {
        setProjects((prev) =>
          prev.map((project) =>
            project.id === teamForm.projectId && !project.teamMemberIds.includes(payload.id)
              ? { ...project, teamMemberIds: [...project.teamMemberIds, payload.id] }
              : project
          )
        )
      }

      setTeamForm({
        userId: "",
        role: "",
        name: "",
        email: "",
        position: "",
        birthdate: undefined,
        phone: "",
        projectId: undefined,
        isActive: true,
      })
      setEditingMemberId(null)
      setTeamSuccess(isEditing ? "Miembro actualizado correctamente." : "Miembro agregado correctamente.")
      pushActivity({
        entity: "Equipo",
        description: isEditing
          ? `Se actualizó la información de ${payload.name}.`
          : `Se agregó a ${payload.name} al equipo.`,
      })
    })
  }

  const handleEditMember = (member: TeamMember) => {
    setEditingMemberId(member.id)
    setTeamForm({
      userId: member.userId,
      role: member.role,
      name: member.name,
      email: member.email,
      position: member.position,
      birthdate: member.birthdate ? new Date(member.birthdate) : undefined,
      phone: member.phone,
      projectId: member.projectId,
      isActive: member.isActive,
    })
  }

  const handleDeleteMember = (memberId: string) => {
    const member = memberLookup[memberId]
    if (!member) return
    simulateRequest(`team-delete:${memberId}`, () => {
      setTeamMembers((prev) => prev.filter((item) => item.id !== memberId))
      setProjects((prev) =>
        prev.map((project) =>
          project.teamMemberIds.includes(memberId)
            ? { ...project, teamMemberIds: project.teamMemberIds.filter((id) => id !== memberId) }
            : project
        )
      )
      setTasks((prev) =>
        prev.map((task) => (task.userId === memberId ? { ...task, userId: "" } : task))
      )
      if (editingMemberId === memberId) {
        setEditingMemberId(null)
      }
      pushActivity({ entity: "Equipo", description: `Se eliminó a ${member.name} del equipo.` })
    })
  }

  const handleTaskSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTaskFormError(null)
    setTaskSuccess(null)

    if (!taskForm.description.trim()) {
      setTaskFormError("La descripción es obligatoria.")
      return
    }
    if (!taskForm.projectId) {
      setTaskFormError("Selecciona un proyecto para la tarea.")
      return
    }
    if (!taskForm.userId) {
      setTaskFormError("Debes asignar un responsable.")
      return
    }
    if (!taskForm.dateline) {
      setTaskFormError("Selecciona una fecha límite con el calendario.")
      return
    }

    const isEditing = Boolean(editingTaskId)
    const actionKey = isEditing ? `task-save:${editingTaskId}` : "task-save"

    simulateRequest(actionKey, () => {
      const dateline = taskForm.dateline as Date
      const payload: Task = {
        id: editingTaskId ?? generateId(),
        description: taskForm.description.trim(),
        projectId: taskForm.projectId,
        status: taskForm.status,
        priority: taskForm.priority,
        userId: taskForm.userId,
        dateline: dateline.toISOString(),
      }

      setTasks((prev) => {
        if (isEditing) {
          return prev.map((task) => (task.id === payload.id ? payload : task))
        }
        return [payload, ...prev]
      })

      if (!projectLookup[payload.projectId]?.teamMemberIds.includes(payload.userId) && payload.userId) {
        setProjects((prev) =>
          prev.map((project) =>
            project.id === payload.projectId
              ? {
                  ...project,
                  teamMemberIds: [...new Set([...project.teamMemberIds, payload.userId])],
                }
              : project
          )
        )
      }

      setTaskForm({
        description: "",
        projectId: "",
        status: "Pendiente",
        priority: "Media",
        userId: "",
        dateline: undefined,
      })
      setEditingTaskId(null)
      setTaskSuccess(isEditing ? "Tarea actualizada correctamente." : "Tarea creada correctamente.")
      pushActivity({
        entity: "Tarea",
        description: isEditing
          ? `Se actualizó la tarea "${payload.description}".`
          : `Se creó la tarea "${payload.description}".`,
      })
      setTaskPage(1)
    })
  }

  const handleTaskEdit = (task: Task) => {
    setEditingTaskId(task.id)
    setTaskForm({
      description: task.description,
      projectId: task.projectId,
      status: task.status,
      priority: task.priority,
      userId: task.userId,
      dateline: new Date(task.dateline),
    })
  }

  const handleTaskDelete = (taskId: string) => {
    const task = tasks.find((item) => item.id === taskId)
    if (!task) return
    simulateRequest(`task-delete:${taskId}`, () => {
      const nextTasks = tasks.filter((item) => item.id !== taskId)
      setTasks(nextTasks)
      setTaskPage((page) => {
        const totalPages = Math.max(1, Math.ceil(nextTasks.length / pageSize))
        return Math.min(page, totalPages)
      })
      pushActivity({ entity: "Tarea", description: `Se eliminó la tarea "${task.description}".` })
    })
  }

  const handleSettingsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSettingsSuccess(null)
    simulateRequest("settings-save", () => {
      setSettingsSuccess("Configuración actualizada correctamente.")
      pushActivity({ entity: "Configuración", description: "Se actualizaron las preferencias del dashboard." })
    })
  }

  const tasksTableRows: TasksTableRow[] = paginatedTasks.map((task) => ({
    id: task.id,
    description: task.description,
    projectId: task.projectId,
    status: task.status,
    priority: task.priority,
    userId: task.userId,
    dateline: task.dateline,
  }))

  const projectStatusBadge = (status: ProjectStatus) => {
    if (status === "Completado") return "default"
    if (status === "En revisión") return "secondary"
    if (status === "Planificado") return "outline"
    return "default"
  }

  const isActionPending = (prefix: string) => pendingState?.key.startsWith(prefix) ?? false

  const dashboardTheme = useMemo(() => {
    return {
      "--background": "oklch(0.987 0.015 150.5)",
      "--foreground": "oklch(0.222 0.04 196.3)",
      "--card": "oklch(0.992 0.01 155.2)",
      "--card-foreground": "oklch(0.222 0.04 196.3)",
      "--popover": "oklch(0.992 0.01 155.2)",
      "--popover-foreground": "oklch(0.222 0.04 196.3)",
      "--primary": "oklch(0.63 0.16 162.11)",
      "--primary-foreground": "oklch(0.99 0.008 170.22)",
      "--secondary": "oklch(0.84 0.12 85.11)",
      "--secondary-foreground": "oklch(0.24 0.04 198.5)",
      "--accent": "oklch(0.87 0.11 110.42)",
      "--accent-foreground": "oklch(0.24 0.04 198.5)",
      "--muted": "oklch(0.92 0.02 150.3)",
      "--muted-foreground": "oklch(0.54 0.045 205.5)",
      "--border": "oklch(0.89 0.02 160.4)",
      "--ring": "oklch(0.7 0.08 170.8)",
      "--destructive": "oklch(0.59 0.23 25.18)",
    } as CSSProperties
  }, [])

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-amber-100 p-6 md:p-10"
      style={dashboardTheme}
    >
      {pendingState && (
        <div className="fixed right-6 top-6 z-50 flex items-center gap-3 rounded-lg bg-primary px-4 py-3 text-primary-foreground shadow-lg">
          <Spinner size="sm" variant="light" />
          <span className="text-sm font-medium">{pendingState.message}</span>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Dashboard de Proyectos
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">
              Gestiona proyectos, tareas y equipo con componentes de shadcn/ui.
            </p>
          </div>
        </header>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="projects">Proyectos</TabsTrigger>
            <TabsTrigger value="tasks">Tareas</TabsTrigger>
            <TabsTrigger value="team">Equipo</TabsTrigger>
            <TabsTrigger value="settings">Configuración</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de proyectos</CardTitle>
                  <Badge variant="secondary">{overviewMetrics.totalProjects}</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold">{overviewMetrics.totalProjects}</div>
                  <p className="text-xs text-muted-foreground">Basado en la memoria actual del dashboard.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tareas completadas</CardTitle>
                  <Badge variant="secondary">{overviewMetrics.completedTasks}</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold">{overviewMetrics.completedTasks}</div>
                  <p className="text-xs text-muted-foreground">Incluye tareas archivadas del histórico reciente.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Horas acumuladas</CardTitle>
                  <Badge variant="secondary">{overviewMetrics.hoursWorked}h</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold">{overviewMetrics.hoursWorked} h</div>
                  <p className="text-xs text-muted-foreground">Estimación calculada según el estado de cada tarea.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Miembros activos</CardTitle>
                  <Badge variant="secondary">{overviewMetrics.activeMembers}</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold">{overviewMetrics.activeMembers}</div>
                  <p className="text-xs text-muted-foreground">Recursos con disponibilidad inmediata.</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="order-2 lg:order-1">
                <CardHeader>
                  <CardTitle>Actividad reciente</CardTitle>
                  <CardDescription>Eventos generados por acciones del equipo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activityLog.length === 0 && (
                    <p className="text-sm text-muted-foreground">Aún no hay actividad registrada.</p>
                  )}
                  {activityLog.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 rounded-md border p-3">
                      <Badge variant="outline" className="mt-0.5">
                        {activity.entity}
                      </Badge>
                      <div className="flex flex-1 flex-col">
                        <span className="text-sm text-muted-foreground">{formatDate(activity.timestamp)}</span>
                        <p className="text-sm font-medium leading-snug">{activity.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="order-1 lg:order-2">
                <CardHeader>
                  <CardTitle>Fechas próximas</CardTitle>
                  <CardDescription>Prioriza tareas según la fecha límite.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {upcomingDeadlines.length === 0 && (
                    <p className="text-sm text-muted-foreground">No hay tareas próximas por vencer.</p>
                  )}
                  {upcomingDeadlines.map((task) => (
                    <div key={task.id} className="flex items-center justify-between rounded-md border p-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium">{task.description}</span>
                        <span className="text-xs text-muted-foreground">
                          Proyecto: {projectLookup[task.projectId]?.title ?? "Sin proyecto"}
                        </span>
                      </div>
                      <Badge variant="outline">{formatDate(task.dateline)}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Crear nuevo proyecto</CardTitle>
                <CardDescription>Completa los campos y asigna el equipo responsable.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={handleProjectSubmit}>
                  {projectFormError && (
                    <Alert variant="destructive">
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{projectFormError}</AlertDescription>
                    </Alert>
                  )}
                  {projectSuccess && (
                    <Alert variant="success">
                      <AlertTitle>Proyecto creado</AlertTitle>
                      <AlertDescription>{projectSuccess}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="project-title">Nombre</Label>
                      <Input
                        id="project-title"
                        value={projectForm.title}
                        onChange={(event) => setProjectForm((prev) => ({ ...prev, title: event.target.value }))}
                        placeholder="Ej. Portal de clientes"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="project-status">Estado</Label>
                      <Select
                        value={projectForm.status}
                        onValueChange={(value: ProjectStatus) => setProjectForm((prev) => ({ ...prev, status: value }))}
                      >
                        <SelectTrigger id="project-status" className="w-full">
                          <SelectValue placeholder="Selecciona un estado" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Planificado">Planificado</SelectItem>
                          <SelectItem value="En progreso">En progreso</SelectItem>
                          <SelectItem value="En revisión">En revisión</SelectItem>
                          <SelectItem value="Completado">Completado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Progreso (%)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={projectForm.progress}
                        onChange={(event) =>
                          setProjectForm((prev) => ({ ...prev, progress: Number(event.target.value) }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Fecha objetivo</Label>
                      <div className="flex flex-col gap-2 md:flex-row md:items-center">
                        <span className="rounded-md border px-3 py-2 text-sm">
                          {projectForm.dueDate ? dateFormatter.format(projectForm.dueDate) : "Sin definir"}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setProjectForm((prev) => ({
                              ...prev,
                              dueDate: prev.dueDate ? undefined : new Date(),
                            }))
                          }
                        >
                          {projectForm.dueDate ? "Limpiar" : "Hoy"}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="project-description">Descripción</Label>
                    <textarea
                      id="project-description"
                      className={textareaStyles}
                      value={projectForm.description}
                      onChange={(event) =>
                        setProjectForm((prev) => ({ ...prev, description: event.target.value }))
                      }
                      placeholder="Describe el alcance, entregables y restricciones principales."
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Selecciona miembros del equipo</Label>
                      <div className="rounded-md border p-4">
                        <div className="flex flex-wrap gap-3">
                          {teamMembers.map((member) => (
                            <label key={member.id} className="flex items-center gap-2 text-sm">
                              <Checkbox
                                checked={projectFormMembers.includes(member.id)}
                                onChange={() => handleProjectMemberToggle(member.id)}
                              />
                              <span>{member.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Selecciona la fecha en el calendario</Label>
                      <div className="rounded-md border">
                        <Calendar
                          mode="single"
                          selected={projectForm.dueDate}
                          onSelect={(date) => setProjectForm((prev) => ({ ...prev, dueDate: date ?? undefined }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setProjectForm({ title: "", description: "", status: "Planificado", progress: 0, dueDate: undefined })
                        setProjectFormMembers([])
                        setProjectFormError(null)
                        setProjectSuccess(null)
                      }}
                    >
                      Limpiar
                    </Button>
                    <Button type="submit" disabled={isActionPending("project-save")}> 
                      {isActionPending("project-save") ? (
                        <span className="flex items-center gap-2">
                          <Spinner size="sm" /> Guardando
                        </span>
                      ) : (
                        "Crear proyecto"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <Card key={project.id} className="flex flex-col justify-between">
                  <CardHeader className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <CardTitle className="text-lg font-semibold">{project.title}</CardTitle>
                        <CardDescription>{project.description}</CardDescription>
                      </div>
                      <Badge variant={projectStatusBadge(project.status)}>{project.status}</Badge>
                    </div>
                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                      <span>Fecha objetivo: {formatDate(project.dueDate)}</span>
                      <span>Creado: {formatDate(project.createdAt)}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progreso</span>
                        <span className="font-medium">{project.progress}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {project.teamMemberIds.length === 0 && (
                        <Badge variant="outline">Sin equipo asignado</Badge>
                      )}
                      {project.teamMemberIds.map((memberId) => (
                        <Badge key={memberId} variant="outline">
                          {memberLookup[memberId]?.name ?? "Miembro desconocido"}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex justify-between gap-2">
                      <Button variant="outline" onClick={() => setSelectedProjectId(project.id)}>
                        Ver detalles
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleProjectDelete(project.id)}
                        disabled={pendingState?.key === `project-delete:${project.id}`}
                      >
                        {pendingState?.key === `project-delete:${project.id}` ? (
                          <span className="flex items-center gap-2">
                            <Spinner size="sm" variant="light" /> Eliminando
                          </span>
                        ) : (
                          "Eliminar"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {selectedProject && (
              <Card>
                <CardHeader>
                  <CardTitle>Detalle del proyecto seleccionado</CardTitle>
                  <CardDescription>Información consolidada del proyecto {selectedProject.title}.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground">Resumen</h3>
                    <p className="text-sm leading-relaxed text-slate-700">{selectedProject.description}</p>
                    <div className="text-sm text-muted-foreground">
                      <p>Estado actual: {selectedProject.status}</p>
                      <p>Fecha objetivo: {formatDate(selectedProject.dueDate)}</p>
                      <p>Creado el: {formatDate(selectedProject.createdAt)}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground">Equipo asignado</h3>
                    <div className="flex flex-col gap-3">
                      {selectedProject.teamMemberIds.length === 0 && (
                        <span className="text-sm text-muted-foreground">Aún no se han asignado miembros.</span>
                      )}
                      {selectedProject.teamMemberIds.map((memberId) => {
                        const member = memberLookup[memberId]
                        if (!member) return null
                        const initials = member.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                        return (
                          <div key={memberId} className="flex items-center gap-3 rounded-md border p-2">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium">{member.name}</span>
                              <span className="text-xs text-muted-foreground">{member.position}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de tareas</CardTitle>
                <CardDescription>Registra, edita y elimina tareas asociadas a tus proyectos.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={handleTaskSubmit}>
                  {taskFormError && (
                    <Alert variant="destructive">
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{taskFormError}</AlertDescription>
                    </Alert>
                  )}
                  {taskSuccess && (
                    <Alert variant="success">
                      <AlertTitle>Tarea guardada</AlertTitle>
                      <AlertDescription>{taskSuccess}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="task-description">Descripción</Label>
                      <Input
                        id="task-description"
                        value={taskForm.description}
                        onChange={(event) => setTaskForm((prev) => ({ ...prev, description: event.target.value }))}
                        placeholder="Describe brevemente la tarea"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Proyecto</Label>
                      <Select
                        value={taskForm.projectId}
                        onValueChange={(value) => setTaskForm((prev) => ({ ...prev, projectId: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona un proyecto" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Estado</Label>
                      <Select
                        value={taskForm.status}
                        onValueChange={(value: TaskStatus) => setTaskForm((prev) => ({ ...prev, status: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pendiente">Pendiente</SelectItem>
                          <SelectItem value="En progreso">En progreso</SelectItem>
                          <SelectItem value="Completado">Completado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Prioridad</Label>
                      <Select
                        value={taskForm.priority}
                        onValueChange={(value: TaskPriority) => setTaskForm((prev) => ({ ...prev, priority: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Baja">Baja</SelectItem>
                          <SelectItem value="Media">Media</SelectItem>
                          <SelectItem value="Alta">Alta</SelectItem>
                          <SelectItem value="Urgente">Urgente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Responsable</Label>
                      <Select
                        value={taskForm.userId}
                        onValueChange={(value) => setTaskForm((prev) => ({ ...prev, userId: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona un miembro" />
                        </SelectTrigger>
                        <SelectContent>
                          {teamMembers.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Fecha límite</Label>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                      <span className="rounded-md border px-3 py-2 text-sm">
                        {taskForm.dateline ? dateFormatter.format(taskForm.dateline) : "Selecciona una fecha"}
                      </span>
                      <div className="rounded-md border">
                        <Calendar
                          mode="single"
                          selected={taskForm.dateline}
                          onSelect={(date) => setTaskForm((prev) => ({ ...prev, dateline: date ?? undefined }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setTaskForm({
                          description: "",
                          projectId: "",
                          status: "Pendiente",
                          priority: "Media",
                          userId: "",
                          dateline: undefined,
                        })
                        setEditingTaskId(null)
                        setTaskFormError(null)
                        setTaskSuccess(null)
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={isActionPending("task-save") || isActionPending(`task-save:${editingTaskId ?? ""}`)}>
                      {isActionPending("task-save") || isActionPending(`task-save:${editingTaskId ?? ""}`) ? (
                        <span className="flex items-center gap-2">
                          <Spinner size="sm" /> Guardando
                        </span>
                      ) : editingTaskId ? (
                        "Actualizar tarea"
                      ) : (
                        "Crear tarea"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Listado de tareas</CardTitle>
                <CardDescription>Acciones disponibles: editar, eliminar y paginar.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <TasksTable
                  tasks={tasksTableRows}
                  projectLookup={Object.fromEntries(projects.map((project) => [project.id, project.title]))}
                  memberLookup={Object.fromEntries(teamMembers.map((member) => [member.id, member.name]))}
                  onEdit={(task) => {
                    const original = tasks.find((item) => item.id === task.id)
                    if (original) {
                      handleTaskEdit(original)
                    }
                  }}
                  onDelete={(taskId) => handleTaskDelete(taskId)}
                />

                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationButton
                        variant="default"
                        onClick={() => setTaskPage(Math.max(1, effectiveTaskPage - 1))}
                        disabled={effectiveTaskPage === 1}
                      >
                        Anterior
                      </PaginationButton>
                    </PaginationItem>
                    {Array.from({ length: totalTaskPages }).map((_, index) => {
                      const pageNumber = index + 1
                      return (
                        <PaginationItem key={pageNumber}>
                          <PaginationButton
                            variant={effectiveTaskPage === pageNumber ? "active" : "default"}
                            onClick={() => setTaskPage(pageNumber)}
                          >
                            {pageNumber}
                          </PaginationButton>
                        </PaginationItem>
                      )
                    })}
                    <PaginationItem>
                      <PaginationButton
                        variant="default"
                        onClick={() => setTaskPage(Math.min(totalTaskPages, effectiveTaskPage + 1))}
                        disabled={effectiveTaskPage === totalTaskPages}
                      >
                        Siguiente
                      </PaginationButton>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Formulario de miembros</CardTitle>
                <CardDescription>Administra el alta, edición y baja de miembros del equipo.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={handleMemberSubmit}>
                  {teamFormError && (
                    <Alert variant="destructive">
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{teamFormError}</AlertDescription>
                    </Alert>
                  )}
                  {teamSuccess && (
                    <Alert variant="success">
                      <AlertTitle>Miembro guardado</AlertTitle>
                      <AlertDescription>{teamSuccess}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="member-userId">Código de usuario</Label>
                      <Input
                        id="member-userId"
                        value={teamForm.userId}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, userId: event.target.value }))}
                        placeholder="USR-1007"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-name">Nombre completo</Label>
                      <Input
                        id="member-name"
                        value={teamForm.name}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, name: event.target.value }))}
                        placeholder="Nombre y apellido"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-email">Correo</Label>
                      <Input
                        id="member-email"
                        type="email"
                        value={teamForm.email}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, email: event.target.value }))}
                        placeholder="nombre@empresa.com"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="member-role">Rol</Label>
                      <Input
                        id="member-role"
                        value={teamForm.role}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, role: event.target.value }))}
                        placeholder="Ej. Backend"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-position">Cargo</Label>
                      <Input
                        id="member-position"
                        value={teamForm.position}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, position: event.target.value }))}
                        placeholder="Ej. Backend Developer"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-phone">Teléfono</Label>
                      <Input
                        id="member-phone"
                        value={teamForm.phone}
                        onChange={(event) => setTeamForm((prev) => ({ ...prev, phone: event.target.value }))}
                        placeholder="+51 900 000 000"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Asignar proyecto</Label>
                      <Select
                        value={teamForm.projectId ?? ""}
                        onValueChange={(value) =>
                          setTeamForm((prev) => ({ ...prev, projectId: value === "" ? undefined : value }))
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona un proyecto" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Sin asignar</SelectItem>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Fecha de nacimiento</Label>
                      <div className="rounded-md border">
                        <Calendar
                          mode="single"
                          selected={teamForm.birthdate}
                          onSelect={(date) => setTeamForm((prev) => ({ ...prev, birthdate: date ?? undefined }))}
                          captionLayout="dropdown"
                          fromYear={1970}
                          toYear={2010}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={teamForm.isActive}
                        onCheckedChange={(checked) => setTeamForm((prev) => ({ ...prev, isActive: checked }))}
                      />
                      <span className="text-sm">Miembro activo</span>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setTeamForm({
                            userId: "",
                            role: "",
                            name: "",
                            email: "",
                            position: "",
                            birthdate: undefined,
                            phone: "",
                            projectId: undefined,
                            isActive: true,
                          })
                          setEditingMemberId(null)
                          setTeamFormError(null)
                          setTeamSuccess(null)
                        }}
                      >
                        Reiniciar
                      </Button>
                      <Button
                        type="submit"
                        disabled={
                          isActionPending("team-save") ||
                          (editingMemberId ? pendingState?.key === `team-save:${editingMemberId}` : false)
                        }
                      >
                        {isActionPending("team-save") ||
                        (editingMemberId ? pendingState?.key === `team-save:${editingMemberId}` : false) ? (
                          <span className="flex items-center gap-2">
                            <Spinner size="sm" /> Guardando
                          </span>
                        ) : editingMemberId ? (
                          "Actualizar miembro"
                        ) : (
                          "Agregar miembro"
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Listado del equipo</CardTitle>
                <CardDescription>Consulta y gestiona toda la información de los miembros.</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-3">Miembro</th>
                      <th className="py-3">Rol</th>
                      <th className="py-3">Correo</th>
                      <th className="py-3">Proyecto</th>
                      <th className="py-3">Estado</th>
                      <th className="py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.map((member) => {
                      const projectName = projectLookup[member.projectId ?? ""]?.title ?? "Sin asignar"
                      const initials = member.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                      return (
                        <tr key={member.id} className="border-b last:border-0">
                          <td className="py-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>{initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium">{member.name}</span>
                                <span className="text-xs text-muted-foreground">{member.position}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3">{member.role || "—"}</td>
                          <td className="py-3">{member.email}</td>
                          <td className="py-3">{projectName}</td>
                          <td className="py-3">
                            <Badge variant={member.isActive ? "default" : "secondary"}>
                              {member.isActive ? "Activo" : "Inactivo"}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleEditMember(member)}>
                                Editar
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteMember(member.id)}
                                disabled={pendingState?.key === `team-delete:${member.id}`}
                              >
                                {pendingState?.key === `team-delete:${member.id}` ? (
                                  <span className="flex items-center gap-2">
                                    <Spinner size="sm" variant="light" /> Eliminando
                                  </span>
                                ) : (
                                  "Eliminar"
                                )}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Preferencias del dashboard</CardTitle>
                <CardDescription>Simulación de ajustes que impactan en la experiencia de los usuarios.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={handleSettingsSubmit}>
                  {settingsSuccess && (
                    <Alert variant="success">
                      <AlertTitle>Configuración actualizada</AlertTitle>
                      <AlertDescription>{settingsSuccess}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Idioma</Label>
                      <Select
                        value={settingsForm.language}
                        onValueChange={(value) => setSettingsForm((prev) => ({ ...prev, language: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="es">Español</SelectItem>
                          <SelectItem value="en">Inglés</SelectItem>
                          <SelectItem value="pt">Portugués</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Zona horaria</Label>
                      <Select
                        value={settingsForm.timezone}
                        onValueChange={(value) => setSettingsForm((prev) => ({ ...prev, timezone: value }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GMT-5">GMT-5 Lima</SelectItem>
                          <SelectItem value="GMT-6">GMT-6 Ciudad de México</SelectItem>
                          <SelectItem value="GMT-3">GMT-3 Buenos Aires</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3 rounded-md border p-4">
                      <Label className="text-sm font-medium">Notificaciones</Label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Correo electrónico</span>
                        <Switch
                          checked={settingsForm.notificationsEmail}
                          onCheckedChange={(checked) =>
                            setSettingsForm((prev) => ({ ...prev, notificationsEmail: checked }))
                          }
                        />
                      </label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Push en la web</span>
                        <Switch
                          checked={settingsForm.notificationsPush}
                          onCheckedChange={(checked) =>
                            setSettingsForm((prev) => ({ ...prev, notificationsPush: checked }))
                          }
                        />
                      </label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Resumen semanal</span>
                        <Switch
                          checked={settingsForm.weeklyDigest}
                          onCheckedChange={(checked) =>
                            setSettingsForm((prev) => ({ ...prev, weeklyDigest: checked }))
                          }
                        />
                      </label>
                    </div>
                    <div className="space-y-3 rounded-md border p-4">
                      <Label className="text-sm font-medium">Apariencia</Label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Modo visual</span>
                        <Select
                          value={settingsForm.themeMode}
                          onValueChange={(value: SettingsState["themeMode"]) =>
                            setSettingsForm((prev) => ({ ...prev, themeMode: value }))
                          }
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Claro">Claro</SelectItem>
                            <SelectItem value="Oscuro">Oscuro</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                      <label className="flex items-center justify-between text-sm">
                        <span>Densidad del dashboard</span>
                        <Select
                          value={settingsForm.dashboardDensity}
                          onValueChange={(value: SettingsState["dashboardDensity"]) =>
                            setSettingsForm((prev) => ({ ...prev, dashboardDensity: value }))
                          }
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Cómodo">Cómodo</SelectItem>
                            <SelectItem value="Compacto">Compacto</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={isActionPending("settings-save")}> 
                      {isActionPending("settings-save") ? (
                        <span className="flex items-center gap-2">
                          <Spinner size="sm" /> Guardando
                        </span>
                      ) : (
                        "Guardar configuración"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}



