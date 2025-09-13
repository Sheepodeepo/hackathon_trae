'use client'

import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useDeletePet } from '@/hooks/use-api'
import { toast } from 'sonner'
import { TrashIcon } from 'lucide-react'
import type { Pet } from '@/lib/api'

interface DeletePetDialogProps {
  pet: Pet
  triggerText?: string
  triggerVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
}

export function DeletePetDialog({ 
  pet, 
  triggerText = 'Delete', 
  triggerVariant = 'destructive' 
}: DeletePetDialogProps) {
  const [open, setOpen] = useState(false)
  const { trigger: deletePet, isMutating } = useDeletePet()

  const handleDelete = async () => {
    try {
      await deletePet(pet.id)
      toast.success(`${pet.name} has been deleted successfully`)
      setOpen(false)
    } catch (error) {
      toast.error('Failed to delete pet. Please try again.')
      console.error('Error deleting pet:', error)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant={triggerVariant} size="sm">
          <TrashIcon className="h-4 w-4 mr-2" />
          {triggerText}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {pet.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete {pet.name}'s profile and all associated health records, logs, and data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleDelete}
            disabled={isMutating}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isMutating ? 'Deleting...' : 'Delete Pet'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}