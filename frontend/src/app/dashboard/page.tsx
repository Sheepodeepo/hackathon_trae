'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth';
import { petAPI, healthLogAPI } from '@/lib/api';
import {
  PawPrint,
  Plus,
  Activity,
  Calendar,
  Heart,
  TrendingUp,
  Bell,
} from 'lucide-react';
import { toast } from 'sonner';

interface Pet {
  id: string;
  name: string;
  species?: string | null;
  breed?: string | null;
  age?: number | null;
  weight?: number | null;
}

interface HealthLog {
  id: string;
  pet_id: string;
  log_type: string;
  description: string;
  log_date: string;
}

export default function DashboardPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [recentLogs, setRecentLogs] = useState<HealthLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const petsData = await petAPI.getPets();
        setPets(petsData);

        // Fetch recent health logs for all pets
        if (petsData.length > 0) {
          const allLogs = [];
          for (const pet of petsData.slice(0, 3)) { // Limit to first 3 pets
            try {
              const logs = await healthLogAPI.getPetHealthLogs(pet.id);
              allLogs.push(...logs.slice(0, 2)); // Get 2 recent logs per pet
            } catch (error) {
              // Continue if health logs fail for a pet
            }
          }
          setRecentLogs(allLogs.slice(0, 5)); // Show max 5 recent logs
        }
      } catch (error: any) {
        toast.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
      default:
        return '🐾';
    }
  };

  const getLogTypeColor = (type: string | null | undefined) => {
    if (!type || typeof type !== 'string') {
      return 'bg-gray-100 text-gray-800'; // Default fallback for missing or invalid type
    }
    switch (type.toLowerCase()) {
      case 'vaccination':
        return 'bg-green-100 text-green-800';
      case 'checkup':
        return 'bg-blue-100 text-blue-800';
      case 'medication':
        return 'bg-purple-100 text-purple-800';
      case 'illness':
        return 'bg-red-100 text-red-800';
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
        {/* Welcome Section */}
        <div className="">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.full_name || user?.username}!
          </h1>
          <p className="text-gray-600 mt-1">
            Today is a great day to care for your furry friends
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Pets</CardTitle>
              <PawPrint className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pets.length}</div>
              <p className="text-xs text-muted-foreground">
                {pets.length > 0 ? 'adorable companions' : 'no pets yet'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Health Records</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentLogs.length}</div>
              <p className="text-xs text-muted-foreground">
                Recent health logs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reminders</CardTitle>
              <Bell className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">
                No pending tasks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Health Index</CardTitle>
              <Heart className="h-4 w-4 text-pink-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Excellent</div>
              <p className="text-xs text-muted-foreground">
                Overall health status is good
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Quick access to common features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/pets/new">
                <Button className="w-full h-20 bg-orange-500 hover:bg-orange-600">
                  <div className="flex flex-col items-center gap-2">
                    <Plus className="h-6 w-6" />
                    <span>Add Pet</span>
                  </div>
                </Button>
              </Link>
              <Link href="/health-logs">
                <Button variant="outline" className="w-full h-20">
                  <div className="flex flex-col items-center gap-2">
                    <Activity className="h-6 w-6" />
                    <span>Log Health</span>
                  </div>
                </Button>
              </Link>
              <Link href="/reminders">
                <Button variant="outline" className="w-full h-20">
                  <div className="flex flex-col items-center gap-2">
                    <Calendar className="h-6 w-6" />
                    <span>Set Reminder</span>
                  </div>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Pets */}
          <Card>
            <CardHeader>
              <CardTitle>My Pets</CardTitle>
              <CardDescription>
                Your furry companions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pets.length === 0 ? (
                <div className="text-center py-8">
                  <PawPrint className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No pets added yet</p>
                  <Link href="/pets/new">
                    <Button className="bg-orange-500 hover:bg-orange-600">
                      Add Your First Pet
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {pets.slice(0, 3).map((pet) => (
                    <div key={pet.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getSpeciesIcon(pet.species)}</span>
                        <div>
                          <p className="font-medium">{pet.name || 'Unnamed Pet'}</p>
                          <p className="text-sm text-gray-500">
                            {pet.breed || 'Unknown breed'} • {pet.age ? `${pet.age} years old` : 'Age unknown'}
                          </p>
                        </div>
                      </div>
                      <Link href={`/pets/${pet.id}`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {pets.length > 3 && (
                    <Link href="/pets">
                      <Button variant="outline" className="w-full">
                        View All {pets.length} Pets
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Health Logs */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Health Records</CardTitle>
              <CardDescription>
                Latest health logs
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No health records yet</p>
                  <Link href="/health-logs">
                    <Button variant="outline">
                      Add Health Record
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className={getLogTypeColor(log.log_type)}>
                          {log.log_type}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(log.log_date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{log.description}</p>
                    </div>
                  ))}
                  <Link href="/health-logs">
                    <Button variant="outline" className="w-full">
                      View All Records
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}