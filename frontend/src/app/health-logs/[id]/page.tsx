'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { healthLogAPI, petAPI } from '@/lib/api';
import { ArrowLeft, Edit, Trash2, Activity, Calendar, Weight, Thermometer, FileText, StickyNote } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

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
  created_at: string;
  updated_at: string;
}

interface Pet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  age?: number;
}

export default function HealthLogDetailPage() {
  const router = useRouter();
  const params = useParams();
  const logId = params.id as string;
  
  const [healthLog, setHealthLog] = useState<HealthLog | null>(null);
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    if (logId) {
      fetchHealthLog();
    }
  }, [logId]);

  const fetchHealthLog = async () => {
    try {
      const logData = await healthLogAPI.getHealthLog(logId);
      setHealthLog(logData);
      
      // 获取宠物信息
      const petData = await petAPI.getPet(logData.pet_id);
      setPet(petData);
    } catch (error: any) {
      toast.error('获取健康记录失败');
      router.push('/health-logs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await healthLogAPI.deleteHealthLog(logId);
      toast.success('健康记录删除成功！');
      router.push('/health-logs');
    } catch (error: any) {
      toast.error('删除健康记录失败');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getLogTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      '体检': 'bg-blue-100 text-blue-800',
      '疫苗': 'bg-green-100 text-green-800',
      '用药': 'bg-purple-100 text-purple-800',
      '疾病': 'bg-red-100 text-red-800',
      '手术': 'bg-orange-100 text-orange-800',
      '美容': 'bg-pink-100 text-pink-800',
      '其他': 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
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

  if (!healthLog || !pet) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">记录不存在</h2>
          <p className="text-gray-600 mb-4">您查找的健康记录不存在或已被删除。</p>
          <Link href="/health-logs">
            <Button>返回健康记录</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/health-logs">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{healthLog.title}</h1>
              <p className="text-gray-600 mt-1">
                {pet.name} 的健康记录
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Link href={`/health-logs/${logId}/edit`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                编辑
              </Button>
            </Link>
            
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>确认删除</DialogTitle>
                  <DialogDescription>
                    您确定要删除这条健康记录吗？此操作无法撤销。
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(false)}
                  >
                    取消
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    {isDeleting ? '删除中...' : '确认删除'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 主要内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 基本信息 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-orange-500" />
                  记录详情
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge className={getLogTypeColor(healthLog.log_type)}>
                    {healthLog.log_type}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    记录于 {formatDate(healthLog.log_date)}
                  </span>
                </div>
                
                {healthLog.description && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      详细描述
                    </h4>
                    <p className="text-gray-700 leading-relaxed">
                      {healthLog.description}
                    </p>
                  </div>
                )}
                
                {healthLog.notes && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <StickyNote className="h-4 w-4" />
                      备注
                    </h4>
                    <p className="text-gray-700 leading-relaxed">
                      {healthLog.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 健康指标 */}
            {(healthLog.weight || healthLog.temperature) && (
              <Card>
                <CardHeader>
                  <CardTitle>健康指标</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {healthLog.weight && (
                      <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                        <Weight className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-sm text-blue-600 font-medium">体重</p>
                          <p className="text-lg font-semibold text-blue-900">
                            {healthLog.weight} kg
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {healthLog.temperature && (
                      <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                        <Thermometer className="h-5 w-5 text-red-600" />
                        <div>
                          <p className="text-sm text-red-600 font-medium">体温</p>
                          <p className="text-lg font-semibold text-red-900">
                            {healthLog.temperature}°C
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* 侧边栏 */}
          <div className="space-y-6">
            {/* 宠物信息 */}
            <Card>
              <CardHeader>
                <CardTitle>相关宠物</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/pets/${pet.id}`} className="block hover:bg-gray-50 p-3 rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-semibold text-lg">
                        {pet.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{pet.name}</h4>
                      <p className="text-sm text-gray-600">
                        {pet.species}
                        {pet.breed && ` · ${pet.breed}`}
                        {pet.age && ` · ${pet.age}岁`}
                      </p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            {/* 记录信息 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  记录信息
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">记录日期</p>
                  <p className="font-medium">{formatDate(healthLog.log_date)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">创建时间</p>
                  <p className="font-medium">{formatDateTime(healthLog.created_at)}</p>
                </div>
                {healthLog.updated_at !== healthLog.created_at && (
                  <div>
                    <p className="text-sm text-gray-600">最后更新</p>
                    <p className="font-medium">{formatDateTime(healthLog.updated_at)}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 快速操作 */}
            <Card>
              <CardHeader>
                <CardTitle>快速操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href={`/health-logs/${logId}/edit`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Edit className="h-4 w-4 mr-2" />
                    编辑记录
                  </Button>
                </Link>
                <Link href={`/health-logs/new?pet=${pet.id}`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Activity className="h-4 w-4 mr-2" />
                    添加新记录
                  </Button>
                </Link>
                <Link href={`/pets/${pet.id}`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    查看宠物详情
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}