'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { healthLogAPI, petAPI } from '@/lib/api';
import { extractErrorMessage } from '@/lib/error-utils';
import { ArrowLeft, Activity } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

const healthLogSchema = z.object({
  pet_id: z.string().min(1, 'Please select a pet'),
  log_type: z.string().min(1, 'Please select log type'),
  title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
  log_date: z.string().min(1, 'Log date is required'),
  weight: z.number().min(0, 'Weight cannot be negative').max(200, 'Weight cannot exceed 200kg').optional(),
  temperature: z.number().min(30, 'Temperature cannot be below 30°C').max(45, 'Temperature cannot exceed 45°C').optional(),
  notes: z.string().max(1000, 'Notes cannot exceed 1000 characters').optional(),
});

type HealthLogFormData = z.infer<typeof healthLogSchema>;

interface Pet {
  id: string;
  name: string;
  species: string;
}

export default function NewHealthLogPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPetId = searchParams.get('pet');
  
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HealthLogFormData>({
    resolver: zodResolver(healthLogSchema),
    mode: 'onSubmit', // Only validate on submit to prevent premature validation
    defaultValues: {
      pet_id: preselectedPetId || '',
      log_type: '',
      title: '',
      description: '',
      log_date: new Date().toISOString().split('T')[0], // Today's date
      weight: undefined,
      temperature: undefined,
      notes: '',
    },
  });

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const data = await petAPI.getPets();
      setPets(data);
    } catch (error: any) {
      toast.error('Failed to fetch pets list');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: HealthLogFormData) => {
    setIsSubmitting(true);
    try {
      // Filter out empty strings and undefined values
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== '' && value !== undefined)
      );
      
      // Convert date string to ISO datetime format
      if (cleanData.log_date) {
        cleanData.log_date = new Date(cleanData.log_date + 'T00:00:00').toISOString();
      }
      
      await healthLogAPI.createHealthLog(cleanData);
      toast.success('Health log added successfully!');
      router.push('/health-logs');
    } catch (error: any) {
      const errorMessage = error.formattedMessage || extractErrorMessage(error) || 'Failed to add health log';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/health-logs">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Add Health Log</h1>
            <p className="text-gray-600 mt-1">
              Record your pet's health status and medical information
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-500" />
              Health Log Information
            </CardTitle>
            <CardDescription>
              Please fill in detailed health log information. Fields marked with * are required
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pet_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Pet *</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">Please select a pet</option>
                            {pets.map(pet => (
                              <option key={pet.id} value={pet.id}>
                                {pet.name} ({pet.species})
                              </option>
                            ))}
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="log_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Log Type *</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">Please select type</option>
                            <option value="Checkup">Checkup</option>
                            <option value="Vaccination">Vaccination</option>
                            <option value="Medication">Medication</option>
                            <option value="Illness">Illness</option>
                            <option value="Surgery">Surgery</option>
                            <option value="Grooming">Grooming</option>
                            <option value="Other">Other</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Log Title *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Annual checkup, Rabies vaccination" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="log_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Log Date *</FormLabel>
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
                      <FormLabel>Detailed Description</FormLabel>
                      <FormControl>
                        <textarea
                          {...field}
                          placeholder="Detailed description of health status, treatment process, doctor's recommendations, etc."
                          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          rows={4}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Health Indicators */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="0.0"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="temperature"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Temperature (°C)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="38.5"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <textarea
                          {...field}
                          placeholder="Other information to record, precautions, etc."
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4">
                  <Link href="/health-logs" className="flex-1">
                    <Button type="button" variant="outline" className="w-full">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Log'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}