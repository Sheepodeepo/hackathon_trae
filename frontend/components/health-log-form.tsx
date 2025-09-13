'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreateHealthLog, usePets } from '@/hooks/use-api'
import { toast } from 'sonner'
import { PlusIcon, ActivityIcon } from 'lucide-react'

const healthLogSchema = z.object({
  pet_id: z.string().min(1, 'Please select a pet'),
  log_type: z.enum(['vaccination', 'medication', 'checkup', 'symptom', 'other'], {
    required_error: 'Please select a log type',
  }),
  description: z.string().min(1, 'Description is required'),
  notes: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
})

type HealthLogFormData = z.infer<typeof healthLogSchema>

interface HealthLogFormProps {
  triggerText?: string
  triggerVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  preselectedPetId?: string
}

export function HealthLogForm({ 
  triggerText = 'Add Health Log', 
  triggerVariant = 'default',
  preselectedPetId 
}: HealthLogFormProps) {
  const [open, setOpen] = useState(false)
  const { data: pets } = usePets()
  const { trigger: createHealthLog, isMutating } = useCreateHealthLog()

  const form = useForm<HealthLogFormData>({
    resolver: zodResolver(healthLogSchema),
    defaultValues: {
      pet_id: preselectedPetId || '',
      log_type: undefined,
      description: '',
      notes: '',
      date: new Date().toISOString().split('T')[0], // Today's date
    },
  })

  const onSubmit = async (data: HealthLogFormData) => {
    try {
      await createHealthLog({
        ...data,
        date: new Date(data.date).toISOString(),
      })
      toast.success('Health log added successfully!')
      setOpen(false)
      form.reset({
        pet_id: preselectedPetId || '',
        log_type: undefined,
        description: '',
        notes: '',
        date: new Date().toISOString().split('T')[0],
      })
    } catch (error) {
      toast.error('Failed to add health log. Please try again.')
      console.error('Error creating health log:', error)
    }
  }

  const logTypeOptions = [
    { value: 'vaccination', label: 'Vaccination' },
    { value: 'medication', label: 'Medication' },
    { value: 'checkup', label: 'Checkup' },
    { value: 'symptom', label: 'Symptom' },
    { value: 'other', label: 'Other' },
  ]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant}>
          <ActivityIcon className="h-4 w-4 mr-2" />
          {triggerText}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Health Log</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pet_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a pet" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pets?.map((pet) => (
                        <SelectItem key={pet.id} value={pet.id}>
                          {pet.name} ({pet.species})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="log_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Log Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select log type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {logTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="Brief description of the health event" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Additional notes, observations, or details"
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isMutating}>
                {isMutating ? 'Adding...' : 'Add Health Log'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}