"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePetMutations } from '@/hooks/use-api';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const petFormSchema = z.object({
  name: z.string().min(1, 'Pet name is required').max(50, 'Name must be less than 50 characters'),
  breed: z.string().min(1, 'Breed is required').max(100, 'Breed must be less than 100 characters'),
  age: z.number().min(0, 'Age must be 0 or greater').max(30, 'Age must be less than 30 years'),
  photo_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type PetFormData = z.infer<typeof petFormSchema>;

interface PetFormModalProps {
  children?: React.ReactNode;
  variant?: 'default' | 'first-pet';
}

export function PetFormModal({ children, variant = 'default' }: PetFormModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createPet } = usePetMutations();

  const form = useForm<PetFormData>({
    resolver: zodResolver(petFormSchema),
    defaultValues: {
      name: '',
      breed: '',
      age: 0,
      photo_url: '',
    },
  });

  const onSubmit = async (data: PetFormData) => {
    setIsSubmitting(true);
    try {
      const petData = {
        ...data,
        photo_url: data.photo_url || undefined,
      };
      
      await createPet(petData);
      toast.success(`${data.name} has been added successfully!`);
      form.reset();
      setOpen(false);
    } catch (error) {
      console.error('Error creating pet:', error);
      toast.error('Failed to add pet. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerButton = children || (
    <Button variant={variant === 'first-pet' ? 'default' : 'outline'}>
      <Plus className="h-4 w-4 mr-2" />
      {variant === 'first-pet' ? 'Add Your First Pet' : 'Add Pet'}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerButton}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {variant === 'first-pet' ? 'Add Your First Pet' : 'Add New Pet'}
          </DialogTitle>
          <DialogDescription>
            Enter your pet's information to start tracking their health and wellness.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Max, Luna, Buddy" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="breed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Breed</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Golden Retriever, Persian Cat" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age (years)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g., 3" 
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="photo_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo URL (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com/pet-photo.jpg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Pet'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}