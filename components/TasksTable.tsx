"use client"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export type TasksTableRow = {
  id: string
  description: string
  projectId: string
  status: string
  priority: string
  userId: string
  dateline: string
}

type TasksTableProps = {
  tasks: TasksTableRow[]
  projectLookup: Record<string, string>
  memberLookup: Record<string, string>
  onEdit: (task: TasksTableRow) => void
  onDelete: (id: string) => void
}

const statusVariant = (status: string) => {
  switch (status) {
    case "Completado":
      return "default" as const
    case "En progreso":
      return "secondary" as const
    case "Pendiente":
      return "outline" as const
    default:
      return "outline" as const
  }
}

const priorityVariant = (priority: string) => {
  switch (priority) {
    case "Urgente":
      return "destructive" as const
    case "Alta":
      return "default" as const
    case "Media":
      return "secondary" as const
    case "Baja":
      return "outline" as const
    default:
      return "outline" as const
  }
}

export function TasksTable({ tasks, projectLookup, memberLookup, onEdit, onDelete }: TasksTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableCaption>Lista de todas las tareas activas.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Tarea</TableHead>
            <TableHead>Proyecto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Prioridad</TableHead>
            <TableHead>Asignado a</TableHead>
            <TableHead>Fecha límite</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-medium">{task.description}</TableCell>
              <TableCell>{projectLookup[task.projectId] ?? "Sin proyecto"}</TableCell>
              <TableCell>
                <Badge variant={statusVariant(task.status)}>{task.status}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
              </TableCell>
              <TableCell>{memberLookup[task.userId] ?? "Sin asignar"}</TableCell>
              <TableCell>{new Date(task.dateline).toLocaleDateString("es-PE")}</TableCell>
              <TableCell className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => onEdit(task)}>
                  Editar
                </Button>
                <Button size="sm" variant="destructive" onClick={() => onDelete(task.id)}>
                  Eliminar
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-sm text-muted-foreground">
                No hay tareas registradas.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
