'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { petAPI } from '@/lib/api';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  Weight,
  Palette,
  CreditCard,
  FileText,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';

interface Pet {
  id: string;
  name: string;
  species?: string | null;
  breed?: string | null;
  age?: number | null;
  weight?: number | null;
  gender?: string | null;
  color?: string | null;
  microchip_id?: string | null;
  medical_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export default function PetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchPet(params.id as string);
    }
  }, [params.id]);

  const fetchPet = async (petId: string) => {
    try {
      const data = await petAPI.getPet(petId);
      setPet(data);
    } catch (error: any) {
      toast.error('Failed to fetch pet information');
      router.push('/pets');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePet = async () => {
    if (!pet) return;
    
    if (!confirm(`Are you sure you want to delete pet "${pet.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await petAPI.deletePet(pet.id);
      toast.success('Pet deleted successfully');
      router.push('/pets');
    } catch (error: any) {
      toast.error('Failed to delete pet');
    }
  };

  const getSpeciesIcon = (species: string | null | undefined) => {
    if (!species || typeof species !== 'string') {
      return '🐾'; // Default fallback for missing or invalid species
    }
    switch (species.toLowerCase()) {
      case 'dog':
      case '狗':
        return '🐕';
      case 'cat':
      case '猫':
        return '🐱';
      case 'bird':
      case '鸟':
        return '🐦';
      case 'fish':
      case '鱼':
        return '🐠';
      case 'rabbit':
      case '兔子':
        return '🐰';
      case 'hamster':
      case '仓鼠':
        return '🐹';
      default:
        return '🐾';
    }
  };

  const getGenderColor = (gender: string | null | undefined) => {
    if (!gender || typeof gender !== 'string') {
      return 'bg-gray-100 text-gray-800';
    }
    switch (gender.toLowerCase()) {
      case 'male':
      case '雄性':
      case '公':
        return 'bg-blue-100 text-blue-800';
      case 'female':
      case '雌性':
      case '母':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Pet Not Found</h2>
          <p className="text-gray-600 mb-4">The specified pet information could not be found</p>
          <Link href="/pets">
            <Button>Back to Pet List</Button>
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
            <Link href="/pets">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{getSpeciesIcon(pet.species)}</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{pet.name || 'Unnamed Pet'}</h1>
                <p className="text-gray-600">{pet.breed || pet.species || 'Unknown breed'}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/pets/${pet.id}/edit`}>
              <Button variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={handleDeletePet}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Pet's basic profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-500">Name</div>
                    <div className="text-lg font-semibold">{pet.name || 'Unnamed Pet'}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-500">Species</div>
                    <div className="text-lg">{pet.species || 'Unknown species'}</div>
                  </div>
                  {pet.breed && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-500">Breed</div>
                      <div className="text-lg">{pet.breed}</div>
                    </div>
                  )}
                  {pet.gender && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-500">Gender</div>
                      <Badge className={getGenderColor(pet.gender)}>
                        {pet.gender}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Physical Characteristics */}
            <Card>
              <CardHeader>
                <CardTitle>Physical Characteristics</CardTitle>
                <CardDescription>Pet's appearance and physical information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {pet.age !== undefined && (
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-orange-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-500">Age</div>
                        <div className="text-lg font-semibold">{pet.age} years old</div>
                      </div>
                    </div>
                  )}
                  {pet.weight !== undefined && (
                    <div className="flex items-center gap-3">
                      <Weight className="h-5 w-5 text-orange-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-500">Weight</div>
                        <div className="text-lg font-semibold">{pet.weight}kg</div>
                      </div>
                    </div>
                  )}
                  {pet.color && (
                    <div className="flex items-center gap-3">
                      <Palette className="h-5 w-5 text-orange-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-500">Color</div>
                        <div className="text-lg font-semibold">{pet.color}</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Other Information */}
            {(pet.microchip_id || pet.medical_notes) && (
              <Card>
                <CardHeader>
                  <CardTitle>Other Information</CardTitle>
                  <CardDescription>Microchip and medical related information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {pet.microchip_id && (
                    <div className="flex items-start gap-3">
                      <CreditCard className="h-5 w-5 text-orange-500 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium text-gray-500">Microchip ID</div>
                        <div className="text-lg font-mono">{pet.microchip_id}</div>
                      </div>
                    </div>
                  )}
                  {pet.medical_notes && (
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-orange-500 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-500 mb-2">Medical Notes</div>
                        <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                          {pet.medical_notes}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/health-logs?pet=${pet.id}`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Activity className="h-4 w-4 mr-2" />
                    View Health Records
                  </Button>
                </Link>
                <Link href={`/health-logs/new?pet=${pet.id}`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    Add Health Record
                  </Button>
                </Link>
                <Link href={`/pets/${pet.id}/edit`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Pet Information
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Profile Information */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm font-medium text-gray-500">Created</div>
                  <div className="text-sm text-gray-700">
                    {new Date(pet.created_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Last Updated</div>
                  <div className="text-sm text-gray-700">
                    {new Date(pet.updated_at).toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}