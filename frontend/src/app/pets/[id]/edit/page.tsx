'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { petAPI } from '@/lib/api';
import { extractErrorMessage } from '@/lib/error-utils';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

const petSchema = z.object({
  name: z.string().min(1, '宠物名称不能为空').max(50, '宠物名称不能超过50个字符'),
  species: z.string().min(1, '请选择宠物种类'),
  breed: z.string().optional(),
  age: z.number().min(0, '年龄不能为负数').max(30, '年龄不能超过30岁').optional(),
  weight: z.number().min(0, '体重不能为负数').max(200, '体重不能超过200kg').optional(),
  gender: z.string().optional(),
  color: z.string().max(50, '颜色描述不能超过50个字符').optional(),
  microchip_id: z.string().max(50, '芯片号不能超过50个字符').optional(),
  medical_notes: z.string().max(500, '医疗备注不能超过500个字符').optional(),
});

type PetFormData = z.infer<typeof petSchema>;

interface Pet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  age?: number;
  weight?: number;
  gender?: string;
  color?: string;
  microchip_id?: string;
  medical_notes?: string;
  created_at: string;
  updated_at: string;
}

export default function EditPetPage() {
  const params = useParams();
  const router = useRouter();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PetFormData>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: '',
      species: '',
      breed: '',
      age: 0, // Use 0 instead of undefined to prevent controlled/uncontrolled warning
      weight: 0, // Use 0 instead of undefined to prevent controlled/uncontrolled warning
      gender: '',
      color: '',
      microchip_id: '',
      medical_notes: '',
    },
  });

  useEffect(() => {
    if (params.id) {
      fetchPet(params.id as string);
    }
  }, [params.id]);

  const fetchPet = async (petId: string) => {
    try {
      const data = await petAPI.getPet(petId);
      setPet(data);
      
      // 填充表单数据
      form.reset({
        name: data.name,
        species: data.species,
        breed: data.breed || '',
        age: data.age,
        weight: data.weight,
        gender: data.gender || '',
        color: data.color || '',
        microchip_id: data.microchip_id || '',
        medical_notes: data.medical_notes || '',
      });
    } catch (error: any) {
      toast.error('获取宠物信息失败');
      router.push('/pets');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: PetFormData) => {
    if (!pet) return;
    
    setIsSubmitting(true);
    try {
      // 过滤掉空字符串和undefined值
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== '' && value !== undefined)
      );
      
      await petAPI.updatePet(pet.id, cleanData);
      toast.success('宠物信息更新成功！');
      router.push(`/pets/${pet.id}`);
    } catch (error: any) {
      const errorMessage = error.formattedMessage || extractErrorMessage(error) || '更新宠物信息失败';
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

  if (!pet) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">宠物不存在</h2>
          <p className="text-gray-600 mb-4">找不到指定的宠物信息</p>
          <Link href="/pets">
            <Button>返回宠物列表</Button>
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
          <Link href={`/pets/${pet.id}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">编辑宠物信息</h1>
            <p className="text-gray-600 mt-1">
              更新 {pet.name} 的档案信息
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PawPrint className="h-5 w-5 text-orange-500" />
              宠物信息
            </CardTitle>
            <CardDescription>
              请更新您宠物的信息，带*的为必填项
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* 基本信息 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>宠物名称 *</FormLabel>
                        <FormControl>
                          <Input placeholder="例如：小白、咪咪" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="species"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>宠物种类 *</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">请选择种类</option>
                            <option value="狗">狗</option>
                            <option value="猫">猫</option>
                            <option value="鸟">鸟</option>
                            <option value="鱼">鱼</option>
                            <option value="兔子">兔子</option>
                            <option value="仓鼠">仓鼠</option>
                            <option value="其他">其他</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="breed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>品种</FormLabel>
                        <FormControl>
                          <Input placeholder="例如：金毛、波斯猫" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>性别</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">请选择性别</option>
                            <option value="雄性">雄性</option>
                            <option value="雌性">雌性</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 物理特征 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>年龄（岁）</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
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
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>体重（kg）</FormLabel>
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
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>颜色</FormLabel>
                        <FormControl>
                          <Input placeholder="例如：棕色、白色" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 其他信息 */}
                <FormField
                  control={form.control}
                  name="microchip_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>芯片号</FormLabel>
                      <FormControl>
                        <Input placeholder="宠物芯片编号（如有）" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="medical_notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>医疗备注</FormLabel>
                      <FormControl>
                        <textarea
                          {...field}
                          placeholder="过敏史、疾病史、特殊注意事项等"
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
                  <Link href={`/pets/${pet.id}`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full">
                      取消
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                  >
                    {isSubmitting ? '保存中...' : '保存更改'}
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