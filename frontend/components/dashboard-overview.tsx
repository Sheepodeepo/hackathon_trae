"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Heart, Pill, Stethoscope, TrendingUp, Plus } from "lucide-react"
import { usePets, useHealthLogs } from "@/hooks/use-api"
import { PetFormModal } from "@/components/pet-form-modal"
import { EditPetModal } from "@/components/edit-pet-modal"
import { DeletePetDialog } from "@/components/delete-pet-dialog"
import { useState } from "react"

export function DashboardOverview() {
  const { pets, isLoading: petsLoading, isError: petsError } = usePets();
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const { healthLogs } = useHealthLogs(selectedPetId);

  // Calculate dashboard stats from real data
  const totalPets = pets?.length || 0;
  const recentHealthLogs = healthLogs?.slice(0, 5) || [];
  const medicationLogs = healthLogs?.filter(log => log.log_type === 'medication') || [];
  const appointmentLogs = healthLogs?.filter(log => log.log_type === 'appointment') || [];

  if (petsLoading) {
    return (
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p>Loading your pets...</p>
          </div>
        </div>
      </section>
    );
  }

  if (petsError) {
    return (
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-500">Error loading pets. Please try again.</p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need in One Dashboard</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get a complete overview of your pet's health status with our intuitive dashboard
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-l-4 border-l-chart-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Total Pets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalPets}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {totalPets === 0 ? 'Add your first pet' : 'Registered pets'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Pill className="h-4 w-4" />
                Medications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{medicationLogs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {medicationLogs.length === 0 ? 'No medications logged' : 'Active medications'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appointmentLogs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {appointmentLogs.length === 0 ? 'No appointments' : 'Scheduled appointments'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Health Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentHealthLogs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {recentHealthLogs.length === 0 ? 'No logs yet' : 'Recent entries'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Pet Profiles */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets && pets.length > 0 ? (
            pets.map((pet) => (
              <Card key={pet.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedPetId(pet.id)}>
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-muted">
                      {pet.photo_url ? (
                        <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-xl">
                          {pet.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{pet.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{pet.breed} • {pet.age} years</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Pet ID</span>
                      <span className="text-sm font-medium">{pet.id.slice(0, 8)}...</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Added</span>
                      <span className="text-sm font-medium">
                        {new Date(pet.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        {pet.age < 1 ? 'Puppy/Kitten' : pet.age > 7 ? 'Senior' : 'Adult'}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Active
                      </Badge>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        View Details
                      </Button>
                      <EditPetModal pet={pet} />
                      <DeletePetDialog pet={pet} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="hover:shadow-lg transition-shadow border-dashed border-2 flex items-center justify-center min-h-[280px] col-span-full">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                  <Heart className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">No Pets Yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Add your first pet to get started with health tracking</p>
                  <PetFormModal />
                </div>
              </div>
            </Card>
          )}
          
          {pets && pets.length > 0 && (
            <Card className="hover:shadow-lg transition-shadow border-dashed border-2 flex items-center justify-center min-h-[280px]">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Add Another Pet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Keep track of all your furry family members</p>
                  <PetFormModal triggerText="Add Pet" />
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </section>
  )
}
