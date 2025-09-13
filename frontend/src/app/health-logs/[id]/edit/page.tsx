'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { healthLogAPI, petAPI } from '@/lib/api';
import { ArrowLeft, Activity } from 'lucide-react';
import { extractErrorMessage } from '@/lib/error-utils';
import { toast } from 'sonner';
import Link from 'next/link';

const healthLogSchema = z.object({
  pet_id: z.string().min(1, 'Please select a pet'),
  log_type: z.string().min(1, 'Please select a record type'),
  title: z.string().min(1, 'Title cannot be empty').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
  log_date: z.string().min(1, 'Please select a date'),
  weight: z.number().min(0, 'Weight cannot be negative').max(200, 'Weight cannot exceed 200kg').optional(),
  temperature: z.number().min(30, 'Temperature cannot be below 30°C').max(45, 'Temperature cannot exceed 45°C').optional(),
  notes: z.string().max(1000, 'Notes cannot exceed 1000 characters').optional(),
});

type HealthLogFormData = z.infer<typeof healthLogSchema>;

interface HealthLog {
  id: string;
  pet_id: string;
  log_type: string;
  title: string;
  description?: string;
  log_date: string;
  weight?: number;
  temperature?: number;
  notes?: string;
}

interface Pet {
  id: string;
  name: string;
  species: string;
}

export default function EditHealthLogPage() {
  const router = useRouter();
  const params = useParams();
  const logId = params.id as string;
  
  const [pets, setPets] = useState<Pet[]>([]);
  const [healthLog, setHealthLog] = useState<HealthLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HealthLogFormData>({
    resolver: zodResolver(healthLogSchema),
    defaultValues: {
      pet_id: '',
      log_type: '',
      title: '',
      description: '',
      log_date: new Date().toISOString().split('T')[0], // Initialize with today's date to prevent controlled/uncontrolled warning
      weight: undefined,
      temperature: undefined,
      notes: '',
    },
  });

  useEffect(() => {
    if (logId) {
      fetchData();
    }
  }, [logId]);

  const fetchData = async () => {
    try {
      // 并行获取宠物列表和健康记录
      const [petsData, logData] = await Promise.all([
        petAPI.getPets(),
        healthLogAPI.getHealthLog(logId)
      ]);
      
      setPets(petsData);
      setHealthLog(logData);
      
      // 设置表单默认值
      form.reset({
        pet_id: logData.pet_id,
        log_type: logData.log_type,
        title: logData.title,
        description: logData.description || '',
        log_date: logData.log_date.split('T')[0], // 只取日期部分
        weight: logData.weight,
        temperature: logData.temperature,
        notes: logData.notes || '',
      });
    } catch (error: any) {
      toast.error('Failed to fetch data');
      router.push('/health-logs');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: HealthLogFormData) => {
    setIsSubmitting(true);
    try {
      // 过滤掉空字符串和undefined值
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== '' && value !== undefined)
      );
      
      // 将日期字符串转换为ISO datetime格式
      if (cleanData.log_date) {
        cleanData.log_date = new Date(cleanData.log_date + 'T00:00:00').toISOString();
      }
      
      await healthLogAPI.updateHealthLog(logId, cleanData);
      toast.success('Health record updated successfully!');
      router.push(`/health-logs/${logId}`);
    } catch (error: any) {
      const errorMessage = error.formattedMessage || extractErrorMessage(error) || 'Failed to update health record';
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

  if (!healthLog) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Record Not Found</h2>
          <p className="text-gray-600 mb-4">The health record you want to edit does not exist or has been deleted.</p>
          <Link href="/health-logs">
            <Button>Back to Health Records</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href={`/health-logs/${logId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Health Record</h1>
            <p className="text-gray-600 mt-1">
              Modify health record information
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-500" />
              Health Record Information
            </CardTitle>
            <CardDescription>
              Please fill in detailed health record information. Fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* 基本信息 */}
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
                        <FormLabel>Record Type *</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">Please select a type</option>
                            <option value="体检">Physical Exam</option>
                            <option value="疫苗">Vaccination</option>
                            <option value="用药">Medication</option>
                            <option value="疾病">Disease</option>
                            <option value="手术">Surgery</option>
                            <option value="美容">Grooming</option>
                            <option value="其他">Other</option>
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
                      <FormLabel>Record Title *</FormLabel>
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
                      <FormLabel>Record Date *</FormLabel>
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
                          placeholder="Detailed description of health condition, treatment process, doctor's recommendations, etc."
                          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          rows={4}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* 健康指标 */}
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
                            value={field.value ?? ''}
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
                            value={field.value ?? ''}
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

                {/* 提交按钮 */}
                <div className="flex gap-4 pt-4">
                  <Link href={`/health-logs/${logId}`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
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