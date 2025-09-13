'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { healthLogAPI, petAPI } from '@/lib/api';
import {
  Plus,
  Calendar,
  Activity,
  FileText,
  Edit,
  Trash2,
  Filter,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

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
}

interface Pet {
  id: string;
  name: string;
  species: string;
}

export default function HealthLogsPage() {
  const searchParams = useSearchParams();
  const selectedPetId = searchParams.get('pet');
  
  const [healthLogs, setHealthLogs] = useState<HealthLog[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLogType, setSelectedLogType] = useState('');
  const [selectedPet, setSelectedPet] = useState(selectedPetId || '');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [logsData, petsData] = await Promise.all([
        healthLogAPI.getHealthLogs(),
        petAPI.getPets()
      ]);
      setHealthLogs(logsData);
      setPets(petsData);
    } catch (error: any) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (logId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete health record "${title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await healthLogAPI.deleteHealthLog(logId);
      setHealthLogs(healthLogs.filter(log => log.id !== logId));
      toast.success('Health record deleted successfully');
    } catch (error: any) {
      toast.error('Failed to delete health record');
    }
  };

  const getLogTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'checkup':
        return 'bg-blue-100 text-blue-800';
      case 'vaccination':
        return 'bg-green-100 text-green-800';
      case 'medication':
        return 'bg-purple-100 text-purple-800';
      case 'illness':
        return 'bg-red-100 text-red-800';
      case 'surgery':
        return 'bg-orange-100 text-orange-800';
      case 'grooming':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLogTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'checkup':
        return '🩺';
      case 'vaccination':
        return '💉';
      case 'medication':
        return '💊';
      case 'illness':
        return '🤒';
      case 'surgery':
        return '🏥';
      case 'grooming':
        return '✂️';
      default:
        return '📝';
    }
  };

  const getPetName = (petId: string) => {
    const pet = pets.find(p => p.id === petId);
    return pet ? (pet.name || 'Unnamed Pet') : 'Unknown Pet';
  };

  // Filter health records
  const filteredLogs = healthLogs.filter(log => {
    const matchesSearch = (log.title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (log.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         getPetName(log.pet_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !selectedLogType || log.log_type === selectedLogType;
    const matchesPet = !selectedPet || log.pet_id === selectedPet;
    
    return matchesSearch && matchesType && matchesPet;
  });

  // Sort by date (newest first)
  const sortedLogs = filteredLogs.sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime());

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
            <h1 className="text-2xl font-bold text-gray-900">Health Records</h1>
            <p className="text-gray-600 mt-1">
              Manage your pet's health files and medical records
            </p>
          </div>
          <Link href="/health-logs/new">
            <Button className="bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <select
                value={selectedPet}
                onChange={(e) => setSelectedPet(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">All Pets</option>
                {pets.map(pet => (
                  <option key={pet.id} value={pet.id}>{pet.name || 'Unnamed Pet'}</option>
                ))}
              </select>
              
              <select
                value={selectedLogType}
                onChange={(e) => setSelectedLogType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">All Types</option>
                <option value="checkup">Checkup</option>
                <option value="vaccination">Vaccination</option>
                <option value="medication">Medication</option>
                <option value="illness">Illness</option>
                <option value="surgery">Surgery</option>
                <option value="grooming">Grooming</option>
                <option value="other">Other</option>
              </select>
              
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedPet('');
                  setSelectedLogType('');
                }}
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Health Records List */}
        {sortedLogs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {healthLogs.length === 0 ? 'No health records yet' : 'No matching records found'}
              </h3>
              <p className="text-gray-500 mb-6">
                {healthLogs.length === 0 
                  ? 'Start recording your pet\'s health status and medical history'
                  : 'Try adjusting your search terms or filters'
                }
              </p>
              {healthLogs.length === 0 && (
                <Link href="/health-logs/new">
                  <Button className="bg-orange-500 hover:bg-orange-600">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Record
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedLogs.map((log) => (
              <Card key={log.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-2xl">{getLogTypeIcon(log.log_type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{log.title}</h3>
                          <Badge className={getLogTypeColor(log.log_type)}>
                            {log.log_type}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <span className="font-medium">Pet:</span>
                            <Link 
                              href={`/pets/${log.pet_id}`}
                              className="text-orange-600 hover:text-orange-700 hover:underline"
                            >
                              {getPetName(log.pet_id)}
                            </Link>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(log.log_date).toLocaleDateString()}
                          </div>
                        </div>
                        
                        {log.description && (
                          <p className="text-gray-700 mb-3">{log.description}</p>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          {log.weight && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-500">Weight:</span>
                              <span>{log.weight}kg</span>
                            </div>
                          )}
                          {log.temperature && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-500">Temperature:</span>
                              <span>{log.temperature}°C</span>
                            </div>
                          )}
                          {log.notes && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-500">Notes:</span>
                              <span className="truncate">{log.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <Link href={`/health-logs/${log.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteLog(log.id, log.title)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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