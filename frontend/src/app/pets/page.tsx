'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { petAPI } from '@/lib/api';
import {
  PawPrint,
  Plus,
  Edit,
  Trash2,
  Eye,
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
}

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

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

  const handleDeletePet = async (petId: string, petName: string) => {
    if (!confirm(`Are you sure you want to delete pet "${petName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await petAPI.deletePet(petId);
      setPets(pets.filter(pet => pet.id !== petId));
      toast.success('Pet deleted successfully');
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
        return '🐕';
      case 'cat':
        return '🐱';
      case 'bird':
        return '🐦';
      case 'fish':
        return '🐠';
      case 'rabbit':
        return '🐰';
      case 'hamster':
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
        return 'bg-blue-100 text-blue-800';
      case 'female':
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Pets</h1>
            <p className="text-gray-600 mt-1">
              Manage your furry friends' information
            </p>
          </div>
          <Link href="/pets/new">
            <Button className="bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Add Pet
            </Button>
          </Link>
        </div>

        {/* Pets Grid */}
        {pets.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <PawPrint className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No pets added yet
              </h3>
              <p className="text-gray-500 mb-6">
                Add your first furry friend and start tracking their health journey
              </p>
              <Link href="/pets/new">
                <Button className="bg-orange-500 hover:bg-orange-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Pet
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet) => (
              <Card key={pet.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{getSpeciesIcon(pet.species)}</span>
                      <div>
                        <CardTitle className="text-lg">{pet.name || 'Unnamed Pet'}</CardTitle>
                        <CardDescription>
                          {pet.breed || pet.species || 'Unknown breed'}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Link href={`/pets/${pet.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/pets/${pet.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeletePet(pet.id, pet.name)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {pet.gender && (
                      <Badge className={getGenderColor(pet.gender)}>
                        {pet.gender}
                      </Badge>
                    )}
                    {pet.age && (
                      <Badge variant="outline">
                        {pet.age} years old
                      </Badge>
                    )}
                    {pet.weight && (
                      <Badge variant="outline">
                        {pet.weight}kg
                      </Badge>
                    )}
                  </div>
                  
                  {pet.color && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Color:</span> {pet.color}
                    </div>
                  )}
                  
                  {pet.microchip_id && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Microchip ID:</span> {pet.microchip_id}
                    </div>
                  )}
                  
                  {pet.medical_notes && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Medical Notes:</span>
                      <p className="mt-1 text-xs">{pet.medical_notes}</p>
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    Added: {new Date(pet.created_at).toLocaleDateString()}
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Link href={`/pets/${pet.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Link href={`/health-logs?pet=${pet.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        Health Records
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}