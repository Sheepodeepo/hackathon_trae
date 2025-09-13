'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useHealthLogs } from '@/hooks/use-api'
import { HealthLogForm } from '@/components/health-log-form'
import { ActivityIcon, CalendarIcon, FileTextIcon } from 'lucide-react'
import { format } from 'date-fns'

interface HealthLogsListProps {
  petId?: string
  showAddButton?: boolean
}

export function HealthLogsList({ petId, showAddButton = true }: HealthLogsListProps) {
  const { data: healthLogs, isLoading, error } = useHealthLogs(petId)

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="h-5 w-5" />
            Health Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="h-5 w-5" />
            Health Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Failed to load health logs. Please try again.</p>
        </CardContent>
      </Card>
    )
  }

  const getLogTypeColor = (logType: string) => {
    switch (logType) {
      case 'vaccination':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'medication':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'checkup':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'symptom':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const getLogTypeLabel = (logType: string) => {
    switch (logType) {
      case 'vaccination':
        return 'Vaccination'
      case 'medication':
        return 'Medication'
      case 'checkup':
        return 'Checkup'
      case 'symptom':
        return 'Symptom'
      default:
        return 'Other'
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="h-5 w-5" />
            Health Logs
          </CardTitle>
          {showAddButton && (
            <HealthLogForm preselectedPetId={petId} triggerVariant="outline" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!healthLogs || healthLogs.length === 0 ? (
          <div className="text-center py-8">
            <FileTextIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Health Logs Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start tracking your pet's health by adding their first log entry
            </p>
            {showAddButton && (
              <HealthLogForm preselectedPetId={petId} />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {healthLogs.map((log) => (
              <div key={log.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge className={getLogTypeColor(log.log_type)}>
                        {getLogTypeLabel(log.log_type)}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <CalendarIcon className="h-4 w-4" />
                        {format(new Date(log.date), 'MMM dd, yyyy')}
                      </div>
                    </div>
                    <h4 className="font-medium">{log.description}</h4>
                    {log.notes && (
                      <p className="text-sm text-muted-foreground">{log.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}